import assert from "node:assert/strict";
import { test } from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { cuentas, competidores, ingestas, metricasPost, posts, perfilesMarca } from "../src/db/schema.ts";
import { construirContextoIdeas } from "../src/lib/ideas/contexto.ts";
import { crearIngestasCompetidor } from "../src/lib/inspiracion/ingestas.ts";
import { perfilMarcaSchema } from "../src/lib/marca/validacion.ts";

test("compone contexto reproducible y aislado con ventanas de observación, e inspiración", async (t) => {
  const client = new PGlite();
  t.after(() => client.close());
  const db = drizzle(client);
  await migrate(db, { migrationsFolder: "drizzle" });
  const [marca, otra] = await db.insert(cuentas).values([{ igUserId: "1", username: "marca" }, { igUserId: "2", username: "ajena" }]).returning();
  const [perfil] = await db.insert(perfilesMarca).values({
    cuentaId: marca.id, ...perfilMarcaSchema.parse({
      nombre: "Marca", publicoObjetivo: "Agencias", tono: "Directo", expresionesEvitar: "Promesas",
      pilares: [{ nombre: "Diseño", temas: ["Marca"] }],
      identidadVisual: { paleta: [{ hex: "#112233", funcion: "primario" }] },
    }),
  }).returning();
  const publicadaEn = new Date("2026-02-01T12:00:00Z");
  const filas = await db.insert(posts).values(Array.from({ length: 9 }, (_, i) => ({
    cuentaId: i === 8 ? otra.id : marca.id, instagramId: String(i), tipo: "imagen" as const,
    shortcode: String(i), url: `https://www.instagram.com/p/${i}/`, publicadaEn, caption: "Contenido ".repeat(50),
  }))).returning();
  const [lote] = await db.insert(ingestas).values({
    cuentaId: marca.id, proveedor: "archivo", claveOrigen: "probar", estado: "completada", iniciadaEn: publicadaEn, finalizadaEn: publicadaEn,
  }).returning();
  await db.insert(metricasPost).values(filas.slice(0, 8).map(({ id }, i) => ({
    postId: id, ingestaId: lote.id, likes: i < 5 ? (i + 1) * 10 : i === 7 ? null : 0, comentarios: 0,
    capturadaEn: new Date(i === 5 ? "2026-02-03T12:00:00Z" : i === 6 ? "2026-04-01T12:00:00Z" : "2026-02-08T12:00:00Z"),
  })));
  const [rival] = await db.insert(competidores).values({ cuentaId: marca.id, username: "rival", activo: true, tipo: "referente" }).returning();
  await crearIngestasCompetidor(db, marca.id, rival.id).importar([{
    id: "99", shortCode: "rival", type: "Image", url: "https://www.instagram.com/p/rival/", timestamp: "2026-02-15T00:00:00Z",
    ownerUsername: "rival", caption: "Una publicación del rival", likesCount: 9, commentsCount: 1,
  }]);
  const ahora = new Date("2026-03-02T12:00:00Z");
  const fechas = { desde: "2026-02-01", hasta: "2026-02-28" };
  const opciones = { ahora, limites: { caption: 30 } };
  const contexto = await construirContextoIdeas(db, marca.id, fechas, opciones);
  assert.deepEqual(await construirContextoIdeas(db, marca.id, fechas, opciones), contexto);
  assert.equal(contexto.marca.find(({ campo }) => campo === "tono")?.id, perfil.id);
  assert.ok(contexto.marca.some(({ campo }) => campo === "identidadVisual"));
  assert.deepEqual(contexto.propias.map(({ id, posicion }) => [id, posicion]), [[filas[4].id, "superior"], [filas[0].id, "inferior"]]);
  assert.equal(contexto.propias[0].observacion.muestra, 5);
  assert.equal(contexto.propias[0].observacion.mediana, 30);
  assert.equal(contexto.propias[0].metricas.reproducciones, null);
  assert.ok(contexto.propias.every(({ captionNoConfiable }) => captionNoConfiable!.length <= 30));
  assert.equal(contexto.competencia[0].diferenciaMensualFrenteAPropia, -7);
  assert.equal(contexto.competidoras[0].clasificacion, "referente");
  assert.equal(contexto.competidoras[0].metricas.interacciones, "9");
  assert.match(contexto.limitaciones.join(" "), /Faltan métricas|muestra pequeña/i);
  const vacio = await construirContextoIdeas(db, otra.id, fechas, { ahora: new Date("2026-03-04") });
  assert.deepEqual(vacio.propias, []);
  assert.deepEqual(vacio.competencia, []);
  assert.match(vacio.limitaciones.join(" "), /Sin cuentas de Inspiración/i);
  const compacto = await construirContextoIdeas(db, marca.id, fechas, { ahora, limites: { bytes: 4096, propias: 1, competidoras: 0 } });
  assert.ok(Buffer.byteLength(JSON.stringify(compacto)) <= 4096);
  assert.ok(compacto.propias.length <= 1);
  assert.deepEqual(compacto.competidoras, []);
  await assert.rejects(construirContextoIdeas(db, marca.id, { desde: "2026-03-01", hasta: "2026-01-01" }, { ahora }));
});
