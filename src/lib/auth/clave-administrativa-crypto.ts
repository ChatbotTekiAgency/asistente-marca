import { createHash, createHmac, randomBytes, scrypt as derivar, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(derivar);
export const duracionAcceso = 15 * 60;

function claveValida(valor: unknown): valor is string {
  return typeof valor === "string" && valor.length > 0 && valor.length <= 128;
}

function digest(valor: string) {
  return createHash("sha256").update(valor).digest();
}

export async function guardarHash(clave: string) {
  const sal = randomBytes(16).toString("hex");
  const hash = await scrypt(clave, sal, 64) as Buffer;
  return sal + ":" + hash.toString("hex");
}

export async function comprobarClave(clave: unknown, hash: string | undefined, inicial: string | undefined) {
  if (!claveValida(clave)) return false;
  if (!hash) return Boolean(inicial && timingSafeEqual(digest(clave), digest(inicial)));
  if (!/^[a-f0-9]{32}:[a-f0-9]{128}$/.test(hash)) return false;
  const [sal, esperado] = hash.split(":");
  const actual = await scrypt(clave, sal, 64) as Buffer;
  return timingSafeEqual(actual, Buffer.from(esperado, "hex"));
}

export function firmarAcceso(sesion: string, credencial: string, vence: number, secreto: string) {
  const firma = createHmac("sha256", secreto).update(JSON.stringify([sesion, credencial, vence])).digest("hex");
  return vence + "." + firma;
}

export function comprobarAcceso(token: string, sesion: string, credencial: string, secreto: string, ahora: number) {
  if (!/^\d{1,12}\.[a-f0-9]{64}$/.test(token)) return false;
  const vence = Number(token.split(".")[0]);
  return vence > ahora && timingSafeEqual(digest(token), digest(firmarAcceso(sesion, credencial, vence, secreto)));
}
