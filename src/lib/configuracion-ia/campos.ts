export type CampoIa = {
  clave: string; etiqueta: string; tipo: "modelo" | "texto" | "numero"; inicial?: string;
  min?: number; max?: number; paso?: number; alterna?: string;
};

const numero = (clave: string, etiqueta: string, min: number, max: number, inicial?: number, paso = 1, alterna?: string): CampoIa =>
  ({ clave, etiqueta, tipo: "numero", min, max, paso, inicial: inicial?.toString(), alterna });
const modelo = (clave: string): CampoIa =>
  ({ clave, etiqueta: "Modelo de Claude", tipo: "modelo", alterna: "ANTHROPIC_MODEL" });
const tarifas = (prefijo: string, min = 0.000001, inicial?: number) => [
  numero(prefijo + "_INPUT_USD_PER_MTOK", "USD por millón de tokens de entrada", min, 1000, inicial, 0.000001),
  numero(prefijo + "_OUTPUT_USD_PER_MTOK", "USD por millón de tokens de salida", min, 1000, inicial, 0.000001),
];

export const modulosIa = {
  chat: { titulo: "Chat", campos: [
    modelo("CHAT_ANTHROPIC_MODEL"),
    numero("AI_DAILY_REQUEST_LIMIT", "Solicitudes diarias por cuenta", 1, 1000, 20),
    numero("CHAT_MAX_INPUT_TOKENS", "Tokens de entrada acumulados por turno", 1000, 200000, 100000),
    numero("CHAT_MAX_OUTPUT_TOKENS", "Tokens de salida por paso", 128, 8000, 2000),
    numero("CHAT_MAX_STEPS", "Pasos del modelo por turno", 2, 5, 3),
    numero("CHAT_MAX_QUERIES", "Consultas a datos por turno", 1, 12, 4),
    numero("CHAT_HISTORY_TURNS", "Turnos previos enviados como contexto", 0, 30, 10),
    numero("CHAT_TIMEOUT_MS", "Tiempo máximo por turno (ms)", 5000, 75000, 65000, 1000),
    numero("CHAT_MAX_COST_USD", "Tope estimado por turno (USD, 0 desactiva el tope)", 0, 50, 0, 0.000001),
    ...tarifas("CHAT", 0, 0),
  ] },
  ideas: { titulo: "Ideas", campos: [
    modelo("IDEAS_ANTHROPIC_MODEL"),
    numero("IDEAS_MAX_PER_REQUEST", "Ideas por solicitud", 1, 5, 5),
    numero("IDEAS_MAX_DAILY_GENERATIONS", "Generaciones diarias por cuenta", 1, 20, 3, 1, "IDEAS_DAILY_LIMIT"),
    numero("IDEAS_MAX_INPUT_TOKENS", "Tokens de entrada por generación", 2000, 50000, 12000),
    numero("IDEAS_MAX_OUTPUT_TOKENS", "Tokens de salida por generación", 800, 6000, 2000),
    numero("IDEAS_TIMEOUT_MS", "Tiempo por generación (ms)", 5000, 75000, 65000, 1000),
    numero("IDEAS_MAX_COST_USD", "Presupuesto por generación (USD)", 0.000001, 20, undefined, 0.000001),
    ...tarifas("IDEAS"),
    numero("IDEAS_CONTEXT_MAX_OWN", "Publicaciones propias en contexto", 0, 12, 8),
    numero("IDEAS_CONTEXT_MAX_COMPETITORS", "Publicaciones de competidores en contexto", 0, 10, 5),
    numero("IDEAS_CONTEXT_MAX_CAPTION", "Caracteres por descripción de publicación", 0, 400, 140),
    numero("IDEAS_CONTEXT_MAX_BYTES", "Tamaño del contexto (bytes)", 4096, 32768, 12288),
  ] },
} satisfies Record<string, { titulo: string; campos: CampoIa[] }>;

export type ModuloIa = keyof typeof modulosIa;
export function esModuloIa(modulo: string): modulo is ModuloIa {
  return Object.hasOwn(modulosIa, modulo);
}

export function camposEfectivos(modulo: ModuloIa, variables: Record<string, string | undefined>) {
  return Object.fromEntries(modulosIa[modulo].campos.map((campo) => [
    campo.clave, variables[campo.clave]?.trim() ?? (campo.alterna && variables[campo.alterna]?.trim()) ?? campo.inicial ?? "",
  ]));
}
