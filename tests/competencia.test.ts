import assert from "node:assert/strict";
import { test } from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { readMigrationFiles } from "drizzle-orm/migrator";
import { drizzle } from "drizzle-orm/pglite";
import { mutacionCompetidor, perfilInstagram } from "../src/lib/inspiracion/contrato.ts";
import { ejecutarMutacionCompetidor } from "../src/lib/inspiracion/operacion.ts";
import { crearRepositorioCompetencia } from "../src/lib/inspiracion/repositorio.ts";

const alta = (perfil: string, activo = true) => mutacionCompetidor.parse({ accion: "crear", datos: { perfil, activo } });

test("normaliza usernames y URLs de perfil y rechaza enlaces ajenos o de contenido", () => {
  for (const entrada of [" @MaRcA.1 ", " HTTPS://WWW.INSTAGRAM.COM/MaRcA.1/?igsh=123 ", "instagram.com/marca.1#perfil"]) {
    assert.equal(perfilInstagram.parse(entrada), "marca.1");
  }
  for (const invalida of [
    "https://instagram.com.ejemplo.test/marca", "https://www.instagram.com@otro.test/marca",
    "https://instagram.com:8080/marca", "https://instagram.com/p/ABC", "https://instagram.com/reel/",
    "https://instagram.com/a/../b", "..", "https://instagram.com/%2e%2e", "javascript:alert(1)",
  ]) assert.equal(perfilInstagram.safeParse(invalida).success, false);
});

test("la mutación exige sesión, vínculo con la cuenta activa y un payload sin IDs de cuenta", async () => {
  let llamadas = 0;
  const escribir = async (id: string) => { assert.equal(id, "activa"); llamadas++; return "guardado" as const; };
  const entrada = { accion: "crear", datos: { perfil: "rival", activo: true } };
  assert.equal(await ejecutarMutacionCompetidor(entrada, "activa", async () => null, escribir), "sin_cuenta");
  const cuenta = async () => ({ id: "activa" });
  assert.equal(await ejecutarMutacionCompetidor(entrada, "otra", cuenta, escribir), "sin_cuenta");
  assert.equal(await ejecutarMutacionCompetidor({ ...entrada, cuentaId: "otra" }, "activa", cuenta, escribir), "invalido");
  assert.equal(llamadas, 0);
  assert.equal(await ejecutarMutacionCompetidor(entrada, "activa", cuenta, escribir), "guardado");
  assert.equal(llamadas, 1);
});

test("registra, aísla, edita y desactiva competidores con clasificación, sin cupos y con revisiones", async (t) => {
  const client = new PGlite();
  t.after(() => client.close());
  const db = drizzle(client);
  const migraciones = readMigrationFiles({ migrationsFolder: "drizzle" });
  for (const migracion of migraciones.slice(0, -1)) await client.exec(migracion.sql.join("\n"));
  const { rows: [marca, otra, historica] } = await client.query<{ id: string }>(
    "INSERT INTO cuentas(ig_user_id, username) VALUES ('1','Marca'),('2','Otra'),('3','Histórica') RETURNING id",
  );
  await client.query(
    "INSERT INTO competidores(cuenta_id, username, nombre, activo, cupo) VALUES ($1, 'preexistente', 'Histórico', true, 1)",
    [historica.id],
  );
  await client.exec(migraciones.at(-1)!.sql.join("\n"));
  const [migrado] = await crearRepositorioCompetencia(db, historica.id).listar();
  assert.equal(migrado.tipo, "competidor");
  assert.equal(migrado.nombre, "Histórico");
  assert.equal(migrado.activo, true);
  const repo = crearRepositorioCompetencia(db, marca.id);
  const aislado = crearRepositorioCompetencia(db, otra.id);
  assert.deepEqual(await repo.listar(), []);
  assert.equal(await repo.guardar(alta("https://instagram.com/MARCA/")), "propia");
  assert.equal(await repo.guardar(alta("@Rival")), "guardado");
  assert.equal(await repo.guardar(alta("https://instagram.com/rival/", false)), "duplicado");
  assert.equal(await aislado.guardar(alta("rival")), "guardado");
  assert.equal(await aislado.guardar(alta("otro_rival")), "guardado");
  const [rival] = await repo.listar();
  assert.equal(rival.url, "https://www.instagram.com/rival/");

  const editar = mutacionCompetidor.parse({ accion: "editar", id: rival.id, revision: rival.revision,
    datos: { perfil: "rival", nombre: "  Rival visible ", descripcion: "Seguimiento", activo: true, tipo: "referente" } });
  assert.equal(await aislado.guardar(editar), "conflicto");
  assert.equal(await repo.guardar(editar), "guardado");
  assert.equal(await repo.guardar(editar), "conflicto");
  const [actual] = await repo.listar();
  assert.equal(actual.tipo, "referente");
  assert.equal(actual.nombre, "Rival visible");
  assert.equal((await aislado.listar())[0].nombre, null);

  for (const perfil of ["rival2", "rival3", "rival4"]) assert.equal(await repo.guardar(alta(perfil)), "guardado");
  const simultaneas = await Promise.all([repo.guardar(alta("rival5")), repo.guardar(alta("rival6"))]);
  assert.deepEqual([...simultaneas].sort(), ["guardado", "guardado"]);
  assert.equal((await repo.listar()).filter((item) => item.activo).length, 6);
  assert.equal(await repo.guardar(alta("en_espera", false)), "guardado");
  assert.equal(await repo.guardar({ accion: "desactivar", id: actual.id, revision: actual.revision }), "guardado");
  assert.equal((await repo.listar()).find((item) => item.id === actual.id)?.activo, false);
  assert.equal(await repo.guardar(alta("nuevo")), "guardado");
});
