import "server-only";

import { and, eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { db } from "@/db";
import { seguridadAdministrativa } from "@/db/schema";
import { env } from "@/env";
import { leerTokenSesion, verifySession } from "./session";
import { comprobarAcceso, comprobarClave, duracionAcceso, firmarAcceso, guardarHash } from "./clave-administrativa-crypto";

const claveId = "administracion";
const cookie = "asistente_marca_administracion";
const filtro = eq(seguridadAdministrativa.id, claveId);
const ahora = () => Math.floor(Date.now() / 1000);

async function leerCredencial() {
  const [fila] = await db.select({ hash: seguridadAdministrativa.hash }).from(seguridadAdministrativa).where(filtro);
  return { hash: fila?.hash, inicial: process.env.ADMIN_ACTION_PASSWORD };
}

export async function validarClaveAdministrativa(entrada: unknown) {
  const { hash, inicial } = await leerCredencial();
  return comprobarClave(entrada, hash, inicial);
}

export async function desbloquearAdministracion(entrada: unknown) {
  if (!await verifySession()) return false;
  const sesion = await leerTokenSesion();
  const { hash, inicial } = await leerCredencial();
  const credencial = hash ?? inicial;
  if (!sesion || !credencial || !await comprobarClave(entrada, hash, inicial)) return false;
  const vence = ahora() + duracionAcceso;
  (await cookies()).set(cookie, firmarAcceso(sesion, credencial, vence, env.SESSION_SECRET), {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: duracionAcceso,
  });
  return true;
}

export async function administracionDesbloqueada() {
  if (!await verifySession()) return false;
  const sesion = await leerTokenSesion();
  const token = (await cookies()).get(cookie)?.value;
  if (!sesion || !token) return false;
  const { hash, inicial } = await leerCredencial();
  const credencial = hash ?? inicial;
  return Boolean(credencial && comprobarAcceso(token, sesion, credencial, env.SESSION_SECRET, ahora()));
}

export async function rotarClaveAdministrativa(anterior: unknown, nueva: string) {
  if (!await administracionDesbloqueada()) return false;
  const { hash, inicial } = await leerCredencial();
  if (!await comprobarClave(anterior, hash, inicial)) return false;
  const siguiente = await guardarHash(nueva);
  const filas = hash
    ? await db.update(seguridadAdministrativa).set({ hash: siguiente })
      .where(and(filtro, eq(seguridadAdministrativa.hash, hash))).returning({ id: seguridadAdministrativa.id })
    : await db.insert(seguridadAdministrativa).values({ id: claveId, hash: siguiente })
      .onConflictDoNothing().returning({ id: seguridadAdministrativa.id });
  if (!filas.length) return false;
  (await cookies()).delete(cookie);
  return true;
}
