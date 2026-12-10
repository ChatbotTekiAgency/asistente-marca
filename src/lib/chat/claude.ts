import "server-only";

import { createAnthropic } from "@ai-sdk/anthropic";
import { z } from "zod";
import { db } from "@/db";
import { env } from "@/env";
import { construirContextoMarca } from "@/lib/marca/contexto";
import { redesSociales } from "@/lib/marca/validacion";
import { obtenerContextoMarca } from "@/lib/marca/servidor";
import { crearGeneradorConHerramientas } from "./generar-con-herramientas";
import { crearHerramientasCompetencia } from "./herramientas-competencia";
import { crearHerramientasInstagram } from "./herramientas-instagram";
import { crearHerramientaLectura } from "./herramientas-lectura";
import type { GenerarRespuesta } from "./proveedor";
import { contarTokensAnthropic, URL_API_ANTHROPIC } from "@/lib/anthropic-transporte";
import { ErrorChat } from "./contrato";
import type { configurarChat } from "@/lib/configuracion-ia/chat";

export function responderClaude(cuenta: { id: string; username: string }, config: ReturnType<typeof configurarChat>): GenerarRespuesta {
  return async (contexto, signal, emitir, emitirGrafica) => {
    if (env.AI_PROVIDER !== "anthropic" || !env.ANTHROPIC_API_KEY || !env.ANTHROPIC_MODEL) {
      throw new Error("Anthropic no está habilitado.");
    }
    signal.throwIfAborted();
    const marca = await obtenerContextoMarca(cuenta.id);
    signal.throwIfAborted();
    let entrada = 0;
    let salida = 0;
    let entradaPrevista = 0;
    let rechazo: ErrorChat | undefined;
    const anthropic = createAnthropic({ apiKey: env.ANTHROPIC_API_KEY, baseURL: URL_API_ANTHROPIC, fetch: async (url, init) => {
      if (String(url) !== `${URL_API_ANTHROPIC}/messages` || typeof init?.body !== "string") {
        throw new Error("Solicitud a Claude inesperada.");
      }
      const tokens = await contarTokensAnthropic(JSON.parse(init.body), init.headers, signal, fetch);
      entradaPrevista = Math.ceil(tokens * 1.2) + 256;
      const costo = ((entrada + entradaPrevista) * config.tarifaEntrada +
        (salida + config.maxSalida) * config.tarifaSalida) / 1_000_000;
      if (entrada + entradaPrevista > config.maxEntrada || (config.presupuesto > 0 && costo > config.presupuesto)) {
        rechazo = new ErrorChat(422, "El turno alcanzó su límite de entrada o presupuesto. Prueba una consulta más corta.");
        throw rechazo;
      }
      return fetch(url, { ...init, signal, redirect: "error" });
    } });
    const lectura = crearHerramientaLectura(config.consultas);
    const herramientas = {
      obtenerPerfilMarca: lectura("Consulta el perfil. Indica la red al pedir estrategia para un canal; se priorizan sus pilares y se conservan los generales.", z.strictObject({ red: z.enum(redesSociales).optional() }),
        async ({ red }) => ({ estado: marca ? "ok" : "sin_datos", perfil: marca && construirContextoMarca(marca, red) })),
      ...crearHerramientasCompetencia(db, cuenta, lectura),
      ...crearHerramientasInstagram(db, cuenta.id, lectura),
    };
    const generar = crearGeneradorConHerramientas(anthropic(config.modelo), herramientas, marca, cuenta.username, {
      pasos: config.pasos, maxSalida: config.maxSalida,
      registrarUso: ({ inputTokens, outputTokens }) => {
        entrada += inputTokens ?? entradaPrevista;
        salida += outputTokens ?? config.maxSalida;
      },
    });
    try { return await generar(contexto, signal, emitir, emitirGrafica); }
    catch (error) { throw rechazo ?? error; }
  };
}
