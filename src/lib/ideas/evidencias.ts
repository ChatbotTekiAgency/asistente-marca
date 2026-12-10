import { and, eq, sql } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import {
  competidores, metricasPostCompetidor, perfilesMarca, posts,
  postsCompetidor,
} from "../../db/schema.ts";
import { publicacionesConUltimaMetrica } from "../instagram/ultima-metrica.ts";
import { construirContextoMarca } from "../marca/contexto.ts";
import { crearRepositorioMarca } from "../marca/repositorio.ts";
import { fuenteHistorica } from "./fuentes.ts";
import type { ReferenciaIdea } from "./contrato.ts";
import type { evidenciasIdeas } from "../../db/schema.ts";

type Evidencia = Pick<typeof evidenciasIdeas.$inferInsert, "tipo" | "postId" | "postCompetidorId"
  | "perfilId" | "campoPerfil" | "relevancia" | "url" | "datos">;
const urlSegura = (url: string) => fuenteHistorica.shape.url.safeParse(url).data ?? null;

export async function resolverEvidenciaIdea<T extends PgQueryResultHKT>(
  db: PgDatabase<T>, cuentaId: string, ref: ReferenciaIdea,
): Promise<Evidencia | null> {
  const comun = { tipo: ref.tipo, relevancia: ref.relevancia };
  switch (ref.tipo) {
    case "publicacion_propia": {
      const base = publicacionesConUltimaMetrica(db, cuentaId, eq(posts.id, ref.id)).as("base");
      const [fila] = await db.select({
        url: base.url, tipo: base.tipo, shortcode: base.shortcode, publicadaEn: base.publicadaEn,
        capturadaEn: base.capturadaEn, likes: base.likes, reproducciones: base.reproducciones,
        caption: sql<string | null>`left(${base.caption}, 240)`,
      }).from(base);
      if (!fila) return null;
      const { url, ...datos } = fila;
      return { ...comun, postId: ref.id, url: urlSegura(url), datos };
    }
    case "publicacion_competidor": {
      const p = postsCompetidor;
      const m = metricasPostCompetidor;
      const ultima = db.select({ likes: m.likes, reproducciones: m.reproducciones,
        capturadaEn: m.capturadaEn }).from(m).where(eq(m.postId, p.id))
        .orderBy(sql`${m.capturadaEn} DESC NULLS LAST, ${m.id} DESC NULLS LAST`).limit(1).as("ultima");
      const [fila] = await db.select({ url: p.url, tipo: p.tipo, shortcode: p.shortcode, publicadaEn: p.publicadaEn,
        usuario: competidores.username, clasificacion: competidores.tipo, caption: sql<string | null>`left(${p.caption}, 240)`,
        likes: ultima.likes, reproducciones: ultima.reproducciones, capturadaEn: ultima.capturadaEn,
      }).from(p).innerJoin(competidores, eq(competidores.id, p.competidorId)).leftJoinLateral(ultima, sql`true`)
        .where(and(eq(competidores.cuentaId, cuentaId), eq(p.id, ref.id)));
      if (!fila) return null;
      const { url, ...datos } = fila;
      return { ...comun, postCompetidorId: ref.id, url: urlSegura(url), datos };
    }
    case "perfil": {
      const [fila] = await db.select({ id: perfilesMarca.id }).from(perfilesMarca)
        .where(and(eq(perfilesMarca.id, ref.id), eq(perfilesMarca.cuentaId, cuentaId)));
      if (!fila) return null;
      const perfil = await crearRepositorioMarca(db).obtener(cuentaId);
      const valor = perfil && construirContextoMarca(perfil.datos)?.[ref.campo];
      return valor ? { ...comun, perfilId: ref.id, campoPerfil: ref.campo, datos: { valor } } : null;
    }
  }
}
