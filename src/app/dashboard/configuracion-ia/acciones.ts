"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { configuracionIa } from "@/db/schema";
import { administracionDesbloqueada, desbloquearAdministracion, rotarClaveAdministrativa } from "@/lib/auth/clave-administrativa";
import { contarTokensAnthropic } from "@/lib/anthropic-transporte";
import { esModuloIa, modulosIa } from "@/lib/configuracion-ia/campos";
import { leerConfiguracionIa } from "@/lib/configuracion-ia/servidor";
import { validarCamposIa } from "@/lib/configuracion-ia/validacion";

type Estado = { ok: boolean; mensaje: string; revision?: string };

export async function guardarConfiguracionIa(modulo: string, anterior: Estado | null, form: FormData): Promise<Estado> {
  if (!esModuloIa(modulo)) return { ok: false, mensaje: "El módulo no está disponible." };
  const revision = z.union([z.literal(""), z.uuid()]).safeParse(anterior?.revision ?? form.get("revision"));
  if (!revision.success) return { ok: false, mensaje: "Recarga la página antes de guardar." };
  const { valores, error } = validarCamposIa(modulo, Object.fromEntries(
    modulosIa[modulo].campos.map(({ clave }) => [clave, String(form.get(clave) ?? "")])));
  if (!valores) return { ok: false, mensaje: error };

  try {
    if (!await administracionDesbloqueada()) return { ok: false, mensaje: "Desbloquea la configuración con la contraseña administrativa." };
    const actual = await leerConfiguracionIa(modulo);
    const campoModelo = modulosIa[modulo].campos.find(campo => campo.tipo === "modelo")!.clave;
    if (valores[campoModelo] !== actual.valores[campoModelo] && actual.variables.ANTHROPIC_API_KEY) {
      try {
        await contarTokensAnthropic({ model: valores[campoModelo], messages: [{ role: "user", content: "Validación de modelo." }] },
          { "x-api-key": actual.variables.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01", "content-type": "application/json" },
          AbortSignal.timeout(10_000), fetch);
      } catch {
        return { ok: false, mensaje: "Claude no pudo verificar ese modelo con la clave configurada." };
      }
    }
    const nuevaRevision = crypto.randomUUID();
    const guardadas = revision.data
      ? await db.update(configuracionIa).set({ valores, revision: nuevaRevision })
        .where(and(eq(configuracionIa.modulo, modulo), eq(configuracionIa.revision, revision.data))).returning()
      : await db.insert(configuracionIa).values({ modulo, valores, revision: nuevaRevision }).onConflictDoNothing().returning();
    if (!guardadas.length) return { ok: false, mensaje: "La configuración cambió en otra sesión. Recarga la página." };
    revalidatePath("/dashboard", "layout");
    return { ok: true, mensaje: "Cambios guardados para las próximas solicitudes.", revision: nuevaRevision };
  } catch {
    return { ok: false, mensaje: "No se pudo guardar la configuración. Intenta de nuevo." };
  }
}

export async function desbloquearConfiguracion(_: Estado | null, form: FormData): Promise<Estado> {
  try {
    const ok = await desbloquearAdministracion(form.get("clave"));
    return { ok, mensaje: ok ? "Configuración desbloqueada." : "Contraseña administrativa incorrecta." };
  } catch {
    return { ok: false, mensaje: "No se pudo verificar la contraseña. Intenta de nuevo." };
  }
}

export async function cambiarClaveAdministrativa(_: Estado | null, form: FormData): Promise<Estado> {
  const nueva = z.string().min(12).max(128).safeParse(form.get("nueva"));
  if (!nueva.success || nueva.data !== form.get("confirmacion") || nueva.data === form.get("actual")) {
    return { ok: false, mensaje: "Escribe una contraseña distinta de 12 a 128 caracteres y confírmala." };
  }
  try {
    const ok = await rotarClaveAdministrativa(form.get("actual"), nueva.data);
    return { ok, mensaje: ok ? "Contraseña actualizada." : "Comprueba la contraseña actual y vuelve a desbloquear la configuración." };
  } catch {
    return { ok: false, mensaje: "No se pudo cambiar la contraseña. Intenta de nuevo." };
  }
}
