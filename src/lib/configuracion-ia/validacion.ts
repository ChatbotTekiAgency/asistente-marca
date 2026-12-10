import { z } from "zod";
import { modeloAnthropic } from "../anthropic-modelo.ts";
import { modulosIa, type ModuloIa } from "./campos.ts";

export function validarCamposIa(modulo: ModuloIa, entrada: Record<string, string | undefined>) {
  const resultado: Record<string, string> = {};
  for (const campo of modulosIa[modulo].campos) {
    const valor = entrada[campo.clave]?.trim() ?? "";
    const regla = campo.tipo === "modelo" ? modeloAnthropic
      : campo.tipo === "texto" ? z.union([z.literal(""), z.string().min(2).max(100)])
        : z.string().regex(/^\d+(?:\.\d+)?$/).transform(Number).pipe(
          campo.paso === 1 || campo.paso === 1000
            ? z.number().int().min(campo.min!).max(campo.max!)
            : z.number().min(campo.min!).max(campo.max!));
    if (!regla.safeParse(valor).success) return { error: `Revisa el valor de «${campo.etiqueta}».` };
    resultado[campo.clave] = valor;
  }
  if (modulo === "chat" && Number(resultado.CHAT_MAX_COST_USD) > 0 &&
      !(Number(resultado.CHAT_INPUT_USD_PER_MTOK) > 0 && Number(resultado.CHAT_OUTPUT_USD_PER_MTOK) > 0)) {
    return { error: "Indica las dos tarifas del modelo para activar el tope de Chat." };
  }
  return { valores: resultado };
}
