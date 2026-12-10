import { and, eq, inArray, sql } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { cuentas, ingestas, metricasPost, posts } from "../../db/schema.ts";
import type { ResultadoIngesta } from "../inspiracion/contrato-ingesta.ts";
import { actualizarPostImportado, guardarLotesInstagram, resultadoDataset } from "./guardar-lote.ts";

export async function guardarIngestaPropia<T extends PgQueryResultHKT>(
  db: PgDatabase<T>,
  origen: { cuentaId: string; proveedor: string; claveOrigen: string; apifyRunId?: string },
  dataset: unknown[],
  iniciadaEn: Date,
): Promise<ResultadoIngesta | null> {
  const { cuentaId } = origen;
  const mismaIngesta = and(
    eq(ingestas.cuentaId, cuentaId),
    eq(ingestas.proveedor, origen.proveedor),
    eq(ingestas.claveOrigen, origen.claveOrigen),
  );
  return db.transaction(async (tx) => {
    const [cuenta] = await tx.select({ username: cuentas.username })
      .from(cuentas).where(eq(cuentas.id, cuentaId)).for("update");
    if (!cuenta) return null;
    const [previa] = await tx.select().from(ingestas).where(mismaIngesta);
    if (previa && (origen.apifyRunId || previa.estado !== "fallida")) {
      return { id: previa.id, repetida: true, estado: previa.estado, procesadas: previa.procesadas,
        insertadas: 0, actualizadas: 0, rechazadas: previa.errores, detalle: [] };
    }

    const { publicaciones, rechazados, estado, mensajeError } = resultadoDataset(dataset, cuenta.username);
    const capturadaEn = new Date();
    const resultado = {
      estado,
      procesadas: publicaciones.length,
      errores: rechazados.length,
      iniciadaEn,
      finalizadaEn: iniciadaEn,
      mensajeError,
    } as const;
    const [{ id }] = await tx.insert(ingestas).values({ ...origen, ...resultado })
      .onConflictDoUpdate({
        target: [ingestas.cuentaId, ingestas.proveedor, ingestas.claveOrigen],
        set: resultado,
      }).returning({ id: ingestas.id });

    const conteos = await guardarLotesInstagram(publicaciones, {
      contarExistentes: async (shortcodes) => (await tx.select({ id: posts.id }).from(posts)
        .where(and(eq(posts.cuentaId, cuentaId), inArray(posts.shortcode, shortcodes)))).length,
      guardarPosts: async (lote) => tx.insert(posts).values(lote.map((post) => ({ ...post, cuentaId })))
        .onConflictDoUpdate({ target: [posts.cuentaId, posts.shortcode], set: actualizarPostImportado })
        .returning({ id: posts.id, shortcode: posts.shortcode }),
      guardarMetricas: async (lote) => tx.insert(metricasPost).values(lote.map((fila) => ({ ...fila, ingestaId: id, capturadaEn }))),
    });
    await tx.update(ingestas).set({ finalizadaEn: sql`clock_timestamp()` }).where(eq(ingestas.id, id));
    return { id, repetida: false, estado, procesadas: publicaciones.length,
      ...conteos,
      rechazadas: rechazados.length, detalle: rechazados };
  });
}
