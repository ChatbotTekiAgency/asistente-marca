import "server-only";
import { and, desc, eq, gte, lt, inArray, isNotNull, isNull, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { capturasSociales, competidores, corridasSociales, perfilesSociales, publicacionesSociales } from "@/db/schema";
import { conBaseTransaccional } from "@/db/transacciones";
import { env } from "@/env";
import { configuracionApifyCompetidores } from "@/lib/inspiracion/apify";
import { crearClienteApify } from "@/lib/instagram/apify-cliente";
import { normalizarPublicacion, type PlataformaPublica, type PublicacionSocial } from "./ingesta-social";

const actores = {
  facebook: ["APIFY_ACTOR_FACEBOOK", "apify/facebook-posts-scraper"],
  tiktok: ["APIFY_ACTOR_TIKTOK", "clockworks/tiktok-scraper"],
  x: ["APIFY_ACTOR_X", "apidojo/twitter-scraper-lite"],
  linkedin: ["APIFY_ACTOR_LINKEDIN", "headofactors/linkedin-company-posts-scraper"],
} as const;

export function configuracionSocial(plataforma: PlataformaPublica) {
  const apify = configuracionApifyCompetidores();
  const [variable, predeterminado] = actores[plataforma];
  const actor = process.env[variable]?.trim().replace("~", "/") || predeterminado;
  if (!apify || !/^[a-zA-Z0-9_-]+\/[a-zA-Z0-9_-]+$/.test(actor)) return null;
  return { actor, maxUsd: plataforma === "facebook" ? apify.maxUsd : 0.50 };
}

export async function leerPerfilesSociales(cuentaId: string, externo: boolean, competidorId?: string) {
  return db.select().from(perfilesSociales).where(and(eq(perfilesSociales.cuentaId, cuentaId),
    inArray(perfilesSociales.rol, externo ? ["competidor", "referente"] : ["propio"]),
    competidorId ? eq(perfilesSociales.competidorId, competidorId) : undefined, isNull(perfilesSociales.archivadoEn)))
    .orderBy(perfilesSociales.plataforma, perfilesSociales.username);
}

type FiltrosSociales = {
  plataforma?: PlataformaPublica; perfil?: string; competidorId?: string; externo?: boolean; limite?: number | null; desde?: string; hasta?: string; tipo?: string;
  perfiles?: string[]; orden?: "reacciones";
};

function alcancePublicaciones(cuentaId: string, filtros: FiltrosSociales) {
  return and(eq(perfilesSociales.cuentaId, cuentaId),
      isNull(perfilesSociales.archivadoEn),
      inArray(perfilesSociales.rol, filtros.externo === undefined ? ["propio","competidor","referente"]
        : filtros.externo ? ["competidor","referente"] : ["propio"]),
      filtros.plataforma ? eq(perfilesSociales.plataforma, filtros.plataforma) : undefined,
      filtros.competidorId ? eq(perfilesSociales.competidorId, filtros.competidorId) : undefined,
      filtros.perfil ? eq(perfilesSociales.id, filtros.perfil) : undefined,
      filtros.perfiles ? inArray(perfilesSociales.id, filtros.perfiles) : undefined,
      filtros.tipo ? eq(publicacionesSociales.tipo, filtros.tipo) : undefined,
      filtros.desde ? gte(publicacionesSociales.publicadaEn, new Date(filtros.desde + "T05:00:00Z")) : undefined,
      filtros.hasta ? lt(publicacionesSociales.publicadaEn, new Date(Date.parse(filtros.hasta + "T05:00:00Z") + 86_400_000)) : undefined);
}

function ultimaCapturaSocial() {
  return db.select().from(capturasSociales)
    .where(eq(capturasSociales.publicacionId, publicacionesSociales.id))
    .orderBy(desc(capturasSociales.capturadaEn), desc(capturasSociales.id)).limit(1).as("ultima_social");
}

export async function leerPublicacionesSociales(cuentaId: string, filtros: FiltrosSociales = {}) {
  const captura = ultimaCapturaSocial();
  const consulta = db.select({
    publicacion: publicacionesSociales, plataforma: perfilesSociales.plataforma,
    username: perfilesSociales.username, rol: sql<"propio" | "competidor" | "referente">`coalesce(${competidores.tipo}, ${perfilesSociales.rol})`,
    marcaExterna: competidores.nombre, cuentaExterna: competidores.username,
    captura: { capturadaEn: captura.capturadaEn, reacciones: captura.reacciones, compartidos: captura.compartidos,
      reproducciones: captura.reproducciones, seguidores: captura.seguidores, comentarios: captura.comentarios, guardados: captura.guardados },
  }).from(publicacionesSociales)
    .innerJoin(perfilesSociales, eq(perfilesSociales.id, publicacionesSociales.perfilId))
    .leftJoin(competidores, eq(competidores.id, perfilesSociales.competidorId))
    .leftJoinLateral(captura, sql`true`)
    .where(and(alcancePublicaciones(cuentaId, filtros), filtros.orden === "reacciones" ? isNotNull(captura.reacciones) : undefined))
    .orderBy(...(filtros.orden === "reacciones" ? [desc(captura.reacciones)] : []),
      desc(publicacionesSociales.publicadaEn), desc(publicacionesSociales.id));
  return filtros.limite === null ? consulta : consulta.limit(filtros.limite ?? 100);
}

export async function leerMuestraAnaliticaSocial(cuentaId: string, filtros: FiltrosSociales & { perfil: string }) {
  const captura = ultimaCapturaSocial();
  return db.select({ publicadaEn: publicacionesSociales.publicadaEn, tipo: publicacionesSociales.tipo,
    reacciones: captura.reacciones, compartidos: captura.compartidos, reproducciones: captura.reproducciones,
    seguidores: captura.seguidores, comentarios: captura.comentarios, guardados: captura.guardados,
    capturadaEn: captura.capturadaEn }).from(publicacionesSociales)
    .innerJoin(perfilesSociales, eq(perfilesSociales.id, publicacionesSociales.perfilId))
    .leftJoinLateral(captura, sql`true`).where(alcancePublicaciones(cuentaId, filtros));
}

export async function capturarPerfilSocial(cuentaId: string, perfilId: string, cantidad: number, competidorId: string | null) {
  const filtro = and(eq(perfilesSociales.cuentaId, cuentaId), eq(perfilesSociales.id, perfilId), isNull(perfilesSociales.archivadoEn),
    competidorId ? eq(perfilesSociales.competidorId, competidorId) : eq(perfilesSociales.rol, "propio"));
  const [perfil] = await db.select().from(perfilesSociales).where(filtro);
  if (!perfil || perfil.plataforma === "instagram") return { ok: false, mensaje: "Perfil no disponible." };
  const config = configuracionSocial(perfil.plataforma);
  if (!config || !env.APIFY_TOKEN) return { ok: false, mensaje: "Captura no habilitada para esta plataforma." };
  const iniciadaEn = new Date();
  const hasta = new Date(iniciadaEn.getTime() + 5 * 60_000);
  const [reserva] = await db.update(perfilesSociales).set({ reservadoHasta: hasta }).where(and(filtro,
    or(isNull(perfilesSociales.reservadoHasta), sql`${perfilesSociales.reservadoHasta} < clock_timestamp()`)))
    .returning({ id: perfilesSociales.id });
  if (!reserva) return { ok: false, mensaje: "Ya hay una captura en curso para este perfil." };
  let finalizada = false;
  try {
    const client = crearClienteApify(env.APIFY_TOKEN, 125);
    const entrada = perfil.plataforma === "facebook" ? { startUrls: [{ url: perfil.url }], resultsLimit: cantidad }
      : perfil.plataforma === "tiktok" ? { profiles: [perfil.username], resultsPerPage: cantidad, profileSorting: "latest", excludePinnedPosts: true }
      : perfil.plataforma === "linkedin" ? { targetUrls: [perfil.url], maxPosts: cantidad, includeReposts: false, includeQuotePosts: false }
      : { searchTerms: [`from:${perfil.username}`], maxItems: cantidad, sort: "Latest" };
    const run = await client.actor(config.actor).call(entrada, {
      maxItems: cantidad, maxTotalChargeUsd: config.maxUsd, runTimeoutSecs: 105, waitSecs: 113, restartOnError: false,
    });
    finalizada = ["SUCCEEDED", "FAILED", "ABORTED", "TIMED-OUT"].includes(run.status);
    if (run.status !== "SUCCEEDED") return { ok: false, mensaje: "Apify no completó la captura." };
    const { items } = await client.dataset(run.defaultDatasetId).listItems({ limit: cantidad });
    const costo = typeof run.externalChargedTotalUsd === "number"
      ? run.externalChargedTotalUsd + (run.usageTotalUsd ?? 0) : run.usageTotalUsd ?? null;
    const filas = new Map<string, PublicacionSocial>();
    for (const item of items) {
      const fila = normalizarPublicacion(perfil.plataforma, perfil.username, item);
      if (fila && !filas.has(fila.idExterno)) filas.set(fila.idExterno, fila);
    }
    await conBaseTransaccional((conn) => conn.transaction(async (tx) => {
      const [guardada] = await tx.insert(corridasSociales).values({
        id: run.id, perfilId, actor: config.actor, iniciadaEn, solicitadas: cantidad, importadas: filas.size,
        costoUsd: costo,
      }).onConflictDoNothing().returning({ id: corridasSociales.id });
      if (!guardada) return;
      const externoId = [...filas.values()].find((fila) => fila.perfilExterno)?.perfilExterno;
      if (externoId && !perfil.externoId) await tx.update(perfilesSociales).set({ externoId }).where(filtro);
      for (const fila of filas.values()) {
        const { idExterno, url, publicadaEn, texto, tipo, medios, reacciones, compartidos, reproducciones, seguidores, comentarios, guardados } = fila;
        const [publicacion] = await tx.insert(publicacionesSociales).values({ perfilId, externoId: idExterno, url, publicadaEn, texto, tipo, medios })
          .onConflictDoUpdate({ target: [publicacionesSociales.perfilId, publicacionesSociales.externoId], set: { url, texto, tipo, medios } })
          .returning({ id: publicacionesSociales.id });
        await tx.insert(capturasSociales).values({
          publicacionId: publicacion.id, corridaId: run.id, capturadaEn: iniciadaEn, reacciones, compartidos, reproducciones, seguidores, comentarios, guardados,
        }).onConflictDoNothing();
      }
    }));
    return { ok: filas.size > 0, mensaje: `${filas.size} de ${cantidad} publicaciones guardadas.`,
      costo };
  } catch (error) {
    const detalle = error && typeof error === "object" ? error as { statusCode?: unknown; type?: unknown } : {};
    const codigo = typeof detalle.statusCode === "number" ? detalle.statusCode : null;
    const tipo = typeof detalle.type === "string" && /^[a-z0-9_-]{1,80}$/i.test(detalle.type) ? detalle.type : null;
    if (codigo && codigo >= 400 && codigo < 500) finalizada = true;
    console.error("Captura social fallida", { plataforma: perfil.plataforma, codigo, tipo });
    return { ok: false, mensaje: codigo ? `Apify rechazó la consulta (HTTP ${codigo}${tipo ? ", " + tipo : ""}).`
      : "No se pudo recuperar o guardar la captura. Revisa el historial de Apify." };
  } finally {
    if (finalizada) await db.update(perfilesSociales).set({ reservadoHasta: null })
      .where(and(filtro, eq(perfilesSociales.reservadoHasta, hasta)));
  }
}
