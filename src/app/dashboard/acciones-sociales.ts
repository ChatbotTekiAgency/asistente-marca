"use server";
import { revalidatePath } from "next/cache";
import { and, eq, isNull, ne } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { competidores, cuentas, perfilesSociales, posts, postsCompetidor } from "@/db/schema";
import { conBaseTransaccional } from "@/db/transacciones";
import { perfilInstagram } from "@/lib/instagram/usuario";
import { getCuentaActiva } from "@/lib/accounts/active-account";
import { capturarPerfilSocial } from "@/lib/ingesta-social-servidor";
import { perfilPublico, plataformaPublica } from "@/lib/ingesta-social";

type Respuesta = { ok: boolean; mensaje: string; costo?: number | null };
const solicitud = z.discriminatedUnion("accion", [
  z.object({ accion: z.literal("agregar"), plataforma: plataformaPublica, url: z.string().max(500) }),
  z.object({ accion: z.literal("editar"), perfil: z.uuid(), url: z.string().max(500) }),
  z.object({ accion: z.literal("editarInstagram"), url: z.string().max(500) }),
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
      const resultado = await capturarPerfilSocial(cuenta.id, datos.perfil, datos.cantidad, competidorId);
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
          isNull(perfilesSociales.competidorId), isNull(perfilesSociales.archivadoEn),
          ne(perfilesSociales.rol, "propio"), ne(perfilesSociales.plataforma, "instagram")))
        .returning({ id: perfilesSociales.id });
      revalidatePath("/dashboard", "layout");
      return vinculado ? { ok: true, mensaje: "Perfil vinculado con su historial." }
        : { ok: false, mensaje: "El perfil ya está vinculado o no está disponible." };
    }
    if (datos.accion === "editarInstagram") {
      const username = perfilInstagram.safeParse(datos.url);
      if (!username.success) return { ok: false, mensaje: "Usa un perfil público de Instagram." };
      const resultado = await conBaseTransaccional((conn) => conn.transaction(async (tx) => {
        const [existente] = padre
          ? await tx.select({ username: competidores.username }).from(competidores).where(and(eq(competidores.cuentaId, cuenta.id), eq(competidores.id, padre.id))).for("update")
          : await tx.select({ username: cuentas.username }).from(cuentas).where(and(eq(cuentas.id, cuenta.id), isNull(cuentas.archivadaEn))).for("update");
        if (!existente) return { ok: false, mensaje: "El perfil ya no está disponible." };
        if (existente.username === username.data) return { ok: true, mensaje: "Perfil guardado." };
        const [historial] = padre
          ? await tx.select({ id: postsCompetidor.id }).from(postsCompetidor).where(eq(postsCompetidor.competidorId, padre.id)).limit(1)
          : await tx.select({ id: posts.id }).from(posts).where(eq(posts.cuentaId, cuenta.id)).limit(1);
        if (historial) return { ok: false, mensaje: "El perfil tiene publicaciones guardadas. Registra el nuevo usuario como una cuenta distinta para conservar su historial por separado." };
        if (padre) await tx.update(competidores).set({ username: username.data, revision: crypto.randomUUID() }).where(eq(competidores.id, padre.id));
        else await tx.update(cuentas).set({ username: username.data }).where(eq(cuentas.id, cuenta.id));
        await tx.update(perfilesSociales).set({ username: username.data, url: "https://www.instagram.com/" + username.data + "/" })
          .where(and(eq(perfilesSociales.cuentaId, cuenta.id), eq(perfilesSociales.plataforma, "instagram"),
            padre ? eq(perfilesSociales.competidorId, padre.id) : eq(perfilesSociales.rol, "propio")));
        return { ok: true, mensaje: "Perfil guardado." };
      }));
      revalidatePath("/dashboard", "layout");
      return resultado;
    }
    if (datos.accion === "editar") {
      const resultado = await conBaseTransaccional((conn) => conn.transaction(async (tx) => {
        const alcance = and(eq(perfilesSociales.id, datos.perfil), eq(perfilesSociales.cuentaId, cuenta.id), isNull(perfilesSociales.archivadoEn),
          padre ? eq(perfilesSociales.competidorId, padre.id) : eq(perfilesSociales.rol, "propio"));
        const [anterior] = await tx.select().from(perfilesSociales).where(alcance).for("update");
        if (!anterior || anterior.plataforma === "instagram") return { ok: false, mensaje: "El perfil ya no está disponible." };
        if (anterior.reservadoHasta && anterior.reservadoHasta > new Date()) return { ok: false, mensaje: "Espera a que termine la captura para editar el perfil." };
        const siguiente = perfilPublico(anterior.plataforma, datos.url);
        if (!siguiente) return { ok: false, mensaje: "Usa el enlace de un perfil público de la misma red." };
        if (siguiente.username === anterior.username) {
          await tx.update(perfilesSociales).set({ url: siguiente.url }).where(alcance);
          return { ok: true, mensaje: "Perfil guardado." };
        }
        const [nuevo] = await tx.insert(perfilesSociales).values({ ...siguiente, cuentaId: cuenta.id,
          plataforma: anterior.plataforma, rol: padre?.tipo ?? "propio", competidorId: padre?.id ?? null,
        }).onConflictDoNothing().returning({ id: perfilesSociales.id });
        if (!nuevo) return { ok: false, mensaje: "Ese usuario ya está registrado en esta marca." };
        await tx.update(perfilesSociales).set({ archivadoEn: new Date() }).where(alcance);
        return { ok: true, mensaje: "Perfil actualizado. Las publicaciones anteriores conservan su origen." };
      }));
      revalidatePath("/dashboard", "layout");
      return resultado;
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
