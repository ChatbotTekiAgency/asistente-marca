"use server";

import { Pool } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { env } from "@/env";
import { getCuentaActiva } from "@/lib/accounts/active-account";
import { crearIngestasCompetidor } from "@/lib/inspiracion/ingestas";
import { MAX_BYTES_JSON, MAX_RESULTADOS_APIFY, MENSAJE_ARCHIVO_JSON, leerDatasetCompetidor } from "@/lib/inspiracion/contrato-ingesta";
import { clienteApifyCompetidores, configuracionApifyCompetidores } from "@/lib/inspiracion/apify";
import { iniciarCorrida, gestionarCorrida, type RespuestaIngesta } from "@/lib/inspiracion/corridas";

const idSchema = z.uuid();
const ordenSchema = z.discriminatedUnion("tipo", [
  z.strictObject({ tipo: z.literal("iniciar"), confirmada: z.literal(true), limite: z.number().int().min(1).max(MAX_RESULTADOS_APIFY), maxUsd: z.number() }),
  z.strictObject({ tipo: z.enum(["consultar", "cancelar"]), id: idSchema }),
]);

async function operar(cuentaEsperada: string, competidorId: string,
  accion: (repo: ReturnType<typeof crearIngestasCompetidor>) => Promise<RespuestaIngesta>,
  revalidarSiempre = true,
): Promise<RespuestaIngesta> {
  try {
    const cuenta = await getCuentaActiva();
    if (!cuenta || cuenta.id !== cuentaEsperada || !idSchema.safeParse(competidorId).success) {
      return { ok: false, mensaje: "Selecciona la cuenta correcta y verifica tu sesión." };
    }
    const pool = new Pool({ connectionString: env.DATABASE_URL, connectionTimeoutMillis: 5_000 });
    let respuesta;
    try {
      respuesta = await accion(crearIngestasCompetidor(drizzle(pool), cuenta.id, competidorId));
    } finally { await pool.end(); }
    if (revalidarSiempre || !respuesta.corridaPendiente) revalidatePath("/dashboard/inspiracion");
    return respuesta;
  } catch {
    return { ok: false, mensaje: "No se pudo completar la operación. Revisa la conexión y la migración." };
  }
}

export async function importarArchivoCompetidor(cuentaEsperada: string, competidorId: string, form: FormData) {
  return operar(cuentaEsperada, competidorId, async (repo) => {
    const archivo = form.get("archivo");
    if (!(archivo instanceof File) || !archivo.name.toLowerCase().endsWith(".json") || archivo.size > MAX_BYTES_JSON) {
      return { ok: false, mensaje: MENSAJE_ARCHIVO_JSON };
    }
    let dataset: unknown[];
    try {
      dataset = leerDatasetCompetidor(new Uint8Array(await archivo.arrayBuffer()));
    } catch (error) {
      return { ok: false, mensaje: error instanceof Error ? error.message : "Archivo inválido." };
    }
    const resultado = await repo.importar(dataset);
    if (!resultado) return { ok: false, mensaje: "El competidor no está disponible para la cuenta activa." };
    return { ok: resultado.estado !== "fallida", mensaje: "Archivo procesado.", resultado };
  });
}

export async function operarApifyCompetidor(cuentaEsperada: string, competidorId: string, entrada: unknown) {
  const orden = ordenSchema.safeParse(entrada);
  if (!orden.success) return { ok: false, mensaje: "Confirma la ejecución y sus límites." };
  return operar(cuentaEsperada, competidorId, async (repo) => {
    const cliente = clienteApifyCompetidores();
    if (!cliente) return { ok: false, mensaje: "Falta configurar el token de Apify en el servidor." };
    if (orden.data.tipo !== "iniciar") return gestionarCorrida(repo, cliente, orden.data.id, orden.data.tipo === "cancelar");
    const config = configuracionApifyCompetidores();
    if (!config || orden.data.maxUsd !== config.maxUsd) {
      return { ok: false, mensaje: "Apify no está habilitado o cambiaron los límites. Recarga antes de confirmar." };
    }
    return iniciarCorrida(repo, cliente, orden.data.limite, config.maxUsd);
  }, orden.data.tipo !== "consultar");
}
