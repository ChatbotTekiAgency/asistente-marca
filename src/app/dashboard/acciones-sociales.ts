"use server";
import { revalidatePath } from "next/cache";
import { and, eq, isNull, ne } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { competidores, perfilesSociales } from "@/db/schema";
import { getCuentaActiva } from "@/lib/accounts/active-account";
import { capturarPerfilSocial } from "@/lib/ingesta-social-servidor";
import { perfilPublico, plataformaPublica } from "@/lib/ingesta-social";

type Respuesta = { ok: boolean; mensaje: string; costo?: number | null };
const solicitud = z.discriminatedUnion("accion", [
  z.object({ accion: z.literal("agregar"), plataforma: plataformaPublica, url: z.string().max(500) }),
  z.object({ accion: z.literal("asignar"), perfil: z.uuid() }),
  z.object({ accion: z.literal("capturar"), perfil: z.uuid(), cantidad: z.number().int().min(1).max(100) }),
]);

export async function gestionarPerfilSocial(esperada: string, competidorId: string | null, _: Respuesta | null, form: FormData): Promise<Respuesta> {
  const cuenta = await getCuentaActiva();
  if (!cuenta || cuenta.id !== esperada) return { ok: false, mensaje: "Selecciona la cuenta activa." };
  const entrada = solicitud.safeParse({
    ...Object.fromEntries(form), cantidad: Number(form.get("cantidad")),
  });
  if (!entrada.success) return { ok: false, mensaje: "Revisa la plataforma, el enlace o la cantidad." };
  const datos = entrada.data;
  try {
    if (datos.accion === "capturar") {
      const resultado = await capturarPerfilSocial(cuenta.id, datos.perfil, datos.cantidad);
      revalidatePath("/dashboard", "layout");
      return resultado;
    }
    const [padre] = competidorId ? await db.select({ id: competidores.id, tipo: competidores.tipo })
      .from(competidores).where(and(eq(competidores.cuentaId, cuenta.id), eq(competidores.id, competidorId))) : [];
    if (competidorId && !padre) return { ok: false, mensaje: "La marca externa no está disponible." };
    if (datos.accion === "asignar") {
      if (!padre) return { ok: false, mensaje: "Selecciona una marca externa." };
      const [vinculado] = await db.update(perfilesSociales).set({ competidorId: padre.id, rol: padre.tipo })
        .where(and(eq(perfilesSociales.cuentaId, cuenta.id), eq(perfilesSociales.id, datos.perfil),
          isNull(perfilesSociales.competidorId), ne(perfilesSociales.rol, "propio"), ne(perfilesSociales.plataforma, "instagram")))
        .returning({ id: perfilesSociales.id });
      revalidatePath("/dashboard", "layout");
      return vinculado ? { ok: true, mensaje: "Perfil vinculado con su historial." }
        : { ok: false, mensaje: "El perfil ya está vinculado o no está disponible." };
    }
    const perfil = perfilPublico(datos.plataforma, datos.url);
    if (!perfil) return { ok: false, mensaje: "Usa un enlace HTTPS de un perfil público de esa plataforma." };
    const [nuevo] = await db.insert(perfilesSociales).values({
      ...perfil, cuentaId: cuenta.id, plataforma: datos.plataforma, rol: padre?.tipo ?? "propio", competidorId: padre?.id ?? null,
    }).onConflictDoNothing().returning({ id: perfilesSociales.id });
    revalidatePath("/dashboard", "layout");
    return nuevo ? { ok: true, mensaje: "Perfil vinculado a la marca." }
      : { ok: false, mensaje: "Este perfil ya está vinculado a la marca." };
  } catch {
    return { ok: false, mensaje: "No se pudo completar la operación. Revisa el perfil o el historial de Apify." };
  }
}
