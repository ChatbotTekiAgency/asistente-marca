import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { createReadStream } from "node:fs";
import { parseArgs } from "node:util";
import { Pool } from "@neondatabase/serverless";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/neon-serverless";
import { z } from "zod";
import { normalizarApify, usuarioInstagram } from "../src/lib/instagram/normalizar-apify.ts";
import { guardarIngestaPropia } from "../src/lib/instagram/ingestas.ts";
import { cuentas, ingestas } from "../src/db/schema.ts";
import { crearIngestasCompetidor } from "../src/lib/inspiracion/ingestas.ts";
import { leerDatasetCompetidor, MAX_BYTES_JSON, type ResultadoIngesta } from "../src/lib/inspiracion/contrato-ingesta.ts";

const uso = "Usa --archivo <ruta> --cuenta <UUID> [--competidor <UUID>] o --archivo <ruta> --validar --usuario <username>.";

function mostrar(resumen: ResultadoIngesta) {
  const { detalle, ...conteos } = resumen;
  console.log(conteos);
  if (detalle.length) console.table(detalle);
  if (resumen.estado === "fallida") process.exitCode = 1;
}

async function main() {
  const { values } = parseArgs({
    options: {
      archivo: { type: "string" },
      cuenta: { type: "string" },
      competidor: { type: "string" },
      usuario: { type: "string" },
      validar: { type: "boolean" },
    },
  });
  if (!values.archivo || (values.validar ? !values.usuario || values.cuenta || values.competidor !== undefined : !values.cuenta || values.usuario)) {
    throw new Error(uso);
  }

  if (values.competidor !== undefined) {
    const cuentaId = z.uuid().parse(values.cuenta);
    const competidorId = z.uuid().parse(values.competidor);
    const partes: Buffer[] = [];
    for await (const parte of createReadStream(values.archivo, { end: MAX_BYTES_JSON })) partes.push(parte);
    let dataset;
    try { dataset = leerDatasetCompetidor(Buffer.concat(partes)); } catch (error) {
      console.error(error instanceof Error ? error.message : "Archivo inválido.");
      process.exitCode = 1;
      return;
    }
    const pool = new Pool({ connectionString: z.string().min(1).parse(process.env.DATABASE_URL), connectionTimeoutMillis: 10_000 });
    try {
      const resumen = await crearIngestasCompetidor(drizzle(pool), cuentaId, competidorId).importar(dataset);
      if (resumen) mostrar(resumen);
      else {
        console.error("El competidor no está disponible para la cuenta indicada.");
        process.exitCode = 1;
      }
    } catch {
      console.error("No se pudo guardar la ingesta del competidor.");
      process.exitCode = 1;
    } finally {
      await pool.end();
    }
    return;
  }

  const iniciadaEn = new Date();
  const archivo = await readFile(values.archivo);
  const dataset: unknown = JSON.parse(archivo.toString("utf8").replace(/^\uFEFF/, ""));
  if (!Array.isArray(dataset)) throw new Error("El archivo debe contener un arreglo JSON.");

  if (values.validar) {
    const usuario = usuarioInstagram.parse(values.usuario);
    const { publicaciones, rechazados } = normalizarApify(dataset, usuario);
    const tipos = Object.groupBy(publicaciones, ({ post }) => post.tipo);
    console.log({
      procesadas: publicaciones.length,
      carruseles: tipos.carrusel?.length ?? 0,
      videos: tipos.video?.length ?? 0,
      imagenes: tipos.imagen?.length ?? 0,
      rechazadas: rechazados.length,
    });
    if (rechazados.length) console.table(rechazados);
    if (!publicaciones.length || rechazados.length) process.exitCode = 1;
    return;
  }

  const cuentaId = z.uuid().parse(values.cuenta);
  const connectionString = z.string().min(1).parse(process.env.DATABASE_URL);
  const pool = new Pool({ connectionString, connectionTimeoutMillis: 10_000 });
  const db = drizzle(pool);
  const origen = {
    cuentaId,
    proveedor: "apify",
    claveOrigen: `archivo:${createHash("sha256").update(JSON.stringify(dataset)).digest("hex")}`,
  };
  try {
    const resumen = await guardarIngestaPropia(db, origen, dataset, iniciadaEn);
    if (!resumen) {
      console.error("No existe una cuenta con el UUID indicado.");
      process.exitCode = 1;
      return;
    }
    mostrar(resumen);
  } catch {
    console.error("No se pudo guardar la ingesta. Verifica la conexión y que las migraciones estén aplicadas.");
    try {
      const [cuenta] = await db.select({ id: cuentas.id }).from(cuentas).where(eq(cuentas.id, cuentaId));
      if (cuenta) await db.insert(ingestas).values({
        ...origen, estado: "fallida", errores: 1, iniciadaEn, finalizadaEn: new Date(),
        mensajeError: "Falló la escritura del lote en la base de datos.",
      }).onConflictDoNothing();
    } catch {
      console.error("Tampoco se pudo registrar el fallo en ingestas.");
    }
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

main().catch(() => {
  console.error(`Verifica el archivo JSON y los argumentos. ${uso}`);
  process.exitCode = 1;
});
