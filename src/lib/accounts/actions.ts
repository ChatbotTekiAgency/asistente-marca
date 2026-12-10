
"use server";

import { cookies } from "next/headers";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { db } from "@/db";
import { cuentas } from "@/db/schema";
import { verifySession } from "@/lib/auth/session";
import { perfilInstagram } from "@/lib/instagram/usuario";

async function guardarCuentaActiva(id: string) {
  (await cookies()).set("cuenta_activa", id, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function crearCuenta(_: { ok: boolean; mensaje: string } | null, form: FormData) {
  if (!await verifySession()) return { ok: false, mensaje: "Vuelve a iniciar sesión." };
  const usuario = perfilInstagram.safeParse(form.get("perfil"));
  if (!usuario.success) return { ok: false, mensaje: "Escribe el usuario o la URL de un perfil de Instagram." };
  try {
    const [cuenta] = await db.insert(cuentas).values({ username: usuario.data })
      .onConflictDoNothing().returning({ id: cuentas.id });
    if (!cuenta) return { ok: false, mensaje: "Esta cuenta ya está registrada. Puedes seleccionarla en el encabezado." };
    await guardarCuentaActiva(cuenta.id);
    revalidatePath("/dashboard", "layout");
    return { ok: true, mensaje: `@${usuario.data} está lista para importar publicaciones.` };
  } catch {
    return { ok: false, mensaje: "No se pudo registrar la cuenta. Intenta de nuevo." };
  }
}

export async function seleccionarCuenta(cuentaId: string) {
  // 1. Verificar autenticación
  const session = await verifySession();

  if (!session) {
    throw new Error("Sesión no válida.");
  }

  // 2. Validar UUID recibido
  const validation = z.string().uuid().safeParse(cuentaId);

  if (!validation.success) {
    throw new Error("UUID inválido.");
  }

  // 3. Verificar que la cuenta exista
  const [cuenta] = await db
    .select({ id: cuentas.id })
    .from(cuentas)
    .where(eq(cuentas.id, validation.data))
    .limit(1);

  if (!cuenta) {
    throw new Error("La cuenta no existe.");
  }

  // 4. Guardar UUID en cookie
  await guardarCuentaActiva(cuenta.id);
}
