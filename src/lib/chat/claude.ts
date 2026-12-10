import { leerPublicacionesSociales } from "@/lib/ingesta-social-servidor";
import { plataformaPublica } from "@/lib/ingesta-social";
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
      consultarOtrasRedes: lectura("Consulta publicaciones públicas de TikTok, Facebook, LinkedIn o X de la marca activa y sus referentes. Puedes filtrar por plataforma. Mantén separadas las unidades y plataformas. Cada métrica nula es desconocida y una reproducción no expresa alcance único.",
        z.strictObject({ plataforma: plataformaPublica.optional(), cantidad: z.number().int().min(1).max(10).default(5) }),
        async ({ plataforma, cantidad }) => {
          const filas = await leerPublicacionesSociales(cuenta.id, { plataforma, limite: cantidad });
          return { estado: filas.length ? "ok" : "sin_datos", publicaciones:
            filas.map(({ plataforma, username, rol, marcaExterna, cuentaExterna, publicacion, captura }) => ({ plataforma, username, rol, marcaExterna: marcaExterna || cuentaExterna, url: publicacion.url,
            publicadaEn: publicacion.publicadaEn, capturadaEn: captura?.capturadaEn ?? null,
            formato: publicacion.tipo, textoNoConfiable: publicacion.texto?.slice(0, 180),
            reacciones: captura?.reacciones ?? null, compartidos: captura?.compartidos ?? null,
            reproducciones: captura?.reproducciones ?? null, seguidores: captura?.seguidores ?? null })) };
        }),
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
