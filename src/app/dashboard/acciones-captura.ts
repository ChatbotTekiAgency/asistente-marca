"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { conBaseTransaccional } from "@/db/transacciones";
import { getCuentaActiva } from "@/lib/accounts/active-account";
import { configuracionApifyCompetidores } from "@/lib/inspiracion/apify";
import { MAX_RESULTADOS_APIFY } from "@/lib/inspiracion/contrato-ingesta";
import type { RespuestaIngesta } from "@/lib/inspiracion/corridas";
import { guardarIngestaPropia } from "@/lib/instagram/ingestas";
import { CapturaEnCurso, proveedorApify } from "@/lib/instagram/proveedor-apify";

const limiteCaptura = z.number().int().min(1).max(MAX_RESULTADOS_APIFY);

export async function capturarCuenta(cuentaEsperada: string, cantidad: number): Promise<RespuestaIngesta> {
  try {
    const cuenta = await getCuentaActiva();
    if (!cuenta || cuenta.id !== cuentaEsperada) {
      return { ok: false, mensaje: "Selecciona la cuenta y comprueba tu sesión." };
    }
    const limite = limiteCaptura.safeParse(cantidad);
    const config = configuracionApifyCompetidores();
    if (!limite.success || !config) return { ok: false, mensaje: "Revisa la cantidad y la configuración de Apify." };

    const iniciadaEn = new Date();
    const { idEjecucion, registros } = await proveedorApify.obtenerPublicaciones({
      cuentaId: cuenta.id, limite: limite.data, maxUsd: config.maxUsd, ejecucionAutorizada: true,
    });
    const resultado = await conBaseTransaccional((db) => guardarIngestaPropia(db, {
      cuentaId: cuenta.id, proveedor: "apify", apifyRunId: idEjecucion, claveOrigen: `apify:${idEjecucion}`,
    }, registros, iniciadaEn));
    revalidatePath("/dashboard", "layout");
    if (!resultado || resultado.estado === "fallida") {
      return { ok: false, mensaje: "Apify no devolvió publicaciones públicas válidas de esta cuenta.", resultado: resultado ?? undefined };
    }
    return { ok: true, mensaje: "Consulta completada.", resultado };
  } catch (error) {
    return { ok: false, mensaje: error instanceof CapturaEnCurso
      ? "Ya hay una captura en curso para esta cuenta. Espera antes de volver a pulsar."
      : "No se pudo completar la captura. Comprueba que el perfil sea público y vuelve a intentarlo." };
  }
}
