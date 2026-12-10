import { camposEfectivos } from "./campos.ts";
import { validarCamposIa } from "./validacion.ts";

export function configurarChat(variables: Record<string, string | undefined>) {
  const { valores, error } = validarCamposIa("chat", camposEfectivos("chat", variables));
  if (!valores) throw new Error(error);
  return {
    modelo: valores.CHAT_ANTHROPIC_MODEL,
    cuota: Number(valores.AI_DAILY_REQUEST_LIMIT),
    maxEntrada: Number(valores.CHAT_MAX_INPUT_TOKENS),
    maxSalida: Number(valores.CHAT_MAX_OUTPUT_TOKENS),
    pasos: Number(valores.CHAT_MAX_STEPS),
    consultas: Number(valores.CHAT_MAX_QUERIES),
    historial: Number(valores.CHAT_HISTORY_TURNS),
    timeoutMs: Number(valores.CHAT_TIMEOUT_MS),
    presupuesto: Number(valores.CHAT_MAX_COST_USD),
    tarifaEntrada: Number(valores.CHAT_INPUT_USD_PER_MTOK),
    tarifaSalida: Number(valores.CHAT_OUTPUT_USD_PER_MTOK),
  };
}
