import assert from "node:assert/strict";
import test from "node:test";
import { comprobarAcceso, comprobarClave, firmarAcceso, guardarHash } from "../src/lib/auth/clave-administrativa-crypto.ts";

test("acepta el secreto inicial y lo sustituye por un hash con sal al cambiar la clave", async () => {
  const inicial = "secreto-inicial-prueba";
  const nueva = "otra-clave-de-prueba";
  assert.equal(await comprobarClave(inicial, undefined, inicial), true);
  assert.equal(await comprobarClave("", undefined, inicial), false);
  assert.equal(await comprobarClave(inicial, undefined, undefined), false);
  const hash = await guardarHash(nueva);
  assert.notEqual(hash, await guardarHash(nueva));
  assert.equal(await comprobarClave(nueva, hash, inicial), true);
  assert.equal(await comprobarClave(inicial, hash, inicial), false);
  assert.equal(await comprobarClave(inicial, "invalido", inicial), false);
});

test("el permiso firmado vence, queda ligado a la sesión y se invalida al cambiar la clave", () => {
  const token = firmarAcceso("sesion", "credencial", 1000, "secreto");
  assert.equal(comprobarAcceso(token, "sesion", "credencial", "secreto", 999), true);
  assert.equal(comprobarAcceso(token, "sesion", "credencial", "secreto", 1000), false);
  assert.equal(comprobarAcceso(token, "otra-sesion", "credencial", "secreto", 999), false);
  assert.equal(comprobarAcceso(token, "sesion", "nueva-credencial", "secreto", 999), false);
  assert.equal(comprobarAcceso(token + "a", "sesion", "credencial", "secreto", 999), false);
});
