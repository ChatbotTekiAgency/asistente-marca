import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { neon, Pool } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import { migrate } from "drizzle-orm/neon-serverless/migrator";
import { ZodError } from "zod";
import { configurarIdeas } from "../src/lib/ideas/proveedor-ideas.ts";
import { proveedorClaude } from "../src/lib/anthropic-modelo.ts";
import { contarTokensAnthropic } from "../src/lib/anthropic-transporte.ts";

const variables = process.env;
const auditar = variables.AUDITAR_NEON === "1";

async function verificar() {
  const produccion = variables.VERCEL === "1" && variables.VERCEL_ENV === "production";
  if (!produccion && !auditar) return;

  if (produccion) {
    if (!variables.ADMIN_ACTION_PASSWORD || variables.ADMIN_ACTION_PASSWORD.length < 12) {
      throw new Error("Falta el secreto inicial ADMIN_ACTION_PASSWORD o tiene menos de 12 caracteres.");
    }
    proveedorClaude(variables).parse(variables.AI_PROVIDER);
    configurarIdeas(variables);
    const modelos = new Set([
      variables.ANTHROPIC_MODEL?.trim(),
      variables.IDEAS_ANTHROPIC_MODEL?.trim() || variables.ANTHROPIC_MODEL?.trim(),
    ]);
    if (!variables.ANTHROPIC_API_KEY?.trim()) throw new Error("Falta ANTHROPIC_API_KEY.");
    for (const model of modelos) {
      if (!model) throw new Error("Falta el identificador del modelo de Claude.");
      await contarTokensAnthropic({ model, messages: [{ role: "user", content: "Comprobación de producción." }] },
        { "x-api-key": variables.ANTHROPIC_API_KEY.trim(), "anthropic-version": "2023-06-01", "content-type": "application/json" },
        AbortSignal.timeout(15_000), fetch);
      console.log(`Claude verificado: ${model}`);
    }
  }

  if (!variables.DATABASE_URL) throw new Error("Falta DATABASE_URL.");
  const endpoint = new URL(variables.DATABASE_URL).hostname;
  if (variables.NEON_HOST_ESPERADO && endpoint !== variables.NEON_HOST_ESPERADO) {
    throw new Error("El endpoint Neon no coincide con el destino verificado.");
  }
  const db = neon(variables.DATABASE_URL);
  const [historial] = await db`select to_regclass('drizzle.__drizzle_migrations') is not null as existe`;
  const leerAplicadas = () => db`select hash, created_at::text from drizzle.__drizzle_migrations order by created_at`;
  let aplicadas = historial.existe ? await leerAplicadas() : [];
  const diario = JSON.parse(await readFile("drizzle/meta/_journal.json", "utf8")) as {
    entries: { tag: string; when: number }[];
  };
  const esperadas = await Promise.all(diario.entries.map(async ({ tag, when }) => ({
    hash: createHash("sha256").update(await readFile(`drizzle/${tag}.sql`)).digest("hex"),
    created_at: String(when),
  })));
  const huellasHistoricas = async () => (await db`
    select
      (select concat(count(*), ':', md5(string_agg(to_jsonb(t)::text, ',' order by id))) from enriquecimientos_post t) as clasificaciones,
      (select concat(count(*), ':', md5(string_agg(to_jsonb(t)::text, ',' order by id))) from solicitudes_tendencias t) as investigaciones,
      (select concat(count(*), ':', md5(string_agg(to_jsonb(t)::text, ',' order by id))) from resultados_tendencias t) as resultados,
      (select concat(count(*), ':', md5(string_agg(to_jsonb(t)::text, ',' order by id))) from fuentes_tendencias t) as fuentes,
      (select concat(count(*), ':', md5(string_agg(to_jsonb(t)::text, ',' order by id))) from evidencias_ideas t) as evidencias
  `)[0];
  if ((produccion || auditar) && variables.NEON_HOST_ESPERADO && variables.NEON_MIGRACION_ESPERADA && variables.APLICAR_MIGRACIONES_NEON === "1" && aplicadas.length < esperadas.length) {
    if (!historial.existe || !aplicadas.length || !aplicadas.every((fila, i) =>
      fila.hash === esperadas[i].hash && fila.created_at === esperadas[i].created_at)) {
      throw new Error("El destino no tiene un historial previo de Drizzle compatible.");
    }
    if (variables.NEON_MIGRACION_ESPERADA) {
      const pendientes = diario.entries.slice(aplicadas.length);
      if (pendientes.length !== 1 || pendientes[0].tag !== variables.NEON_MIGRACION_ESPERADA) {
        throw new Error("Las migraciones pendientes no coinciden con la migración autorizada.");
      }
    }
    const antes = auditar ? await huellasHistoricas() : null;
    const pool = new Pool({ connectionString: variables.DATABASE_URL, connectionTimeoutMillis: 5000 });
    try {
      await migrate(drizzle(pool), { migrationsFolder: "drizzle" });
      aplicadas = await leerAplicadas();
    } finally { await pool.end(); }
    if (antes) {
      const despues = await huellasHistoricas();
      if (JSON.stringify(antes) !== JSON.stringify(despues)) {
        throw new Error("Variaron las huellas de los registros históricos durante la migración.");
      }
      console.log("Registros históricos: huellas idénticas antes y después de la migración.");
    }
  }
  const coincide = aplicadas.length === esperadas.length &&
    esperadas.every((fila, i) => fila.hash === aplicadas[i].hash && fila.created_at === aplicadas[i].created_at);
  console.log(`Neon: ${aplicadas.length}/${esperadas.length} migraciones; historial ${coincide ? "verificado" : "divergente o pendiente"}.`);

  if (auditar) {
    console.log(`Endpoint Neon: ${endpoint}`);
    const tablas = await db`select tablename from pg_catalog.pg_tables where schemaname = 'public' order by tablename`;
    for (const { tablename } of tablas) {
      if (!/^[a-z_]+$/.test(tablename)) continue;
      const [fila] = await db.query(`select count(*)::int as total from "${tablename}"`);
      console.log(`${tablename}: ${fila.total}`);
    }
    if (coincide) {
      const [datos] = await db`
        select
          (select md5(string_agg(username || ':' || coalesce(ig_user_id, ''), ',' order by username)) from cuentas) as cuentas,
          (select md5(string_agg(c.ig_user_id || ':' || p.shortcode, ',' order by c.ig_user_id, p.shortcode))
            from posts p join cuentas c on c.id = p.cuenta_id) as propias,
          (select md5(string_agg(c.ig_user_id || ':' || r.username || ':' || p.shortcode, ','
            order by c.ig_user_id, r.username, p.shortcode))
            from posts_competidor p join competidores r on r.id = p.competidor_id
            join cuentas c on c.id = r.cuenta_id) as competencia
      `;
      console.log("Huellas de cuentas y publicaciones:", datos);
      const cobertura = await db`select 'propia' as fuente, count(*) as capturas,
        count(likes) as likes, count(seguidores) as seguidores, count(alcance) as alcance,
        count(*) filter (where likes is not null and seguidores > 0) as engagement from metricas_post
        union all select 'inspiracion', count(*), count(likes), count(seguidores), count(alcance),
        count(*) filter (where likes is not null and seguidores > 0) from metricas_post_competidor`;
      console.log("Cobertura de métricas:", cobertura);
      for (const tabla of ["generaciones_ideas"]) {
        const proveedores = await db.query(`select proveedor, estado, count(*)::int as total from "${tabla}" group by 1, 2 order by 1, 2`);
        console.log(`Proveedores en ${tabla}:`, proveedores);
      }
    }
    if (variables.APIFY_COMPETIDORES_HABILITADO === "true") {
      if (!variables.APIFY_TOKEN?.trim()) throw new Error("Falta APIFY_TOKEN.");
      const limite = Number(variables.APIFY_COMPETIDORES_MAX_RESULTADOS ?? 20);
      const costo = Number(variables.APIFY_COMPETIDORES_MAX_USD);
      if (!Number.isInteger(limite) || limite < 1 || limite > 100 || !(costo >= 0.01 && costo <= 100)) {
        throw new Error("Límites de Apify inválidos.");
      }
      const respuesta = await fetch("https://api.apify.com/v2/users/me", {
        headers: { authorization: `Bearer ${variables.APIFY_TOKEN.trim()}` }, signal: AbortSignal.timeout(10_000),
      });
      if (!respuesta.ok) throw new Error(`Apify rechazó la conexión: HTTP ${respuesta.status}.`);
      console.log(`Apify verificado: cantidad sugerida para competidores ${limite}, USD ${costo} por corrida.`);
      if (produccion && variables.AUDITAR_CORRIDAS_SOCIALES === "1") {
        for (const actor of ["apify~facebook-posts-scraper", "clockworks~tiktok-scraper"]) {
          const listado = await fetch(`https://api.apify.com/v2/acts/${actor}/runs?desc=1&limit=3`, {
            headers: { authorization: `Bearer ${variables.APIFY_TOKEN.trim()}` }, signal: AbortSignal.timeout(12_000),
          });
          if (!listado.ok) {
            console.log(`Historial ${actor}: HTTP ${listado.status}.`);
            continue;
          }
          const { data } = await listado.json();
          console.log(`Historial ${actor}:`, data.items.map((run: {
            id: string; status: string; startedAt: string; usageTotalUsd?: number; externalChargedTotalUsd?: number;
          }) => ({
            id: run.id, estado: run.status, fecha: run.startedAt, consumoUsd: run.usageTotalUsd,
            cargoActorUsd: run.externalChargedTotalUsd,
          })));
        }
      }
    }

  }
  if (!coincide) throw new Error("Comprueba el historial de Drizzle en la base de destino.");
}

verificar().catch((error: unknown) => {
  if (error instanceof ZodError) {
    console.error("Variables faltantes o inválidas:", error.issues.map((issue) => issue.path.join(".")).filter(Boolean).join(", "));
  } else {
    console.error(error instanceof Error ? error.message : "Falló la verificación de producción.");
  }
  process.exitCode = 1;
});
