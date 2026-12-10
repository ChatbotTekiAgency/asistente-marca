import { z } from "zod";
import { identidadVisualSchema } from "./identidad-visual.ts";

export const limitesMarca = {
  nombre: 120,
  sector: 120,
  descripcion: 1200,
  productosServicios: 1200,
  propuestaValor: 800,
  publicoObjetivo: 800,
  necesidades: 800,
  intereses: 800,
  problemas: 800,
  personalidad: 600,
  tono: 600,
  valores: 600,
  expresionesPreferidas: 600,
  expresionesEvitar: 600,
  objetivos: 1000,
  diferenciadores: 1000,
} as const;

export const camposMarca = Object.keys(limitesMarca) as (keyof typeof limitesMarca)[];
export type CampoMarca = typeof camposMarca[number];

export const redesSociales = ["LinkedIn", "Instagram", "Facebook", "TikTok", "X", "WhatsApp"] as const;
export type RedSocial = typeof redesSociales[number];
export const camposEstrategicos = {
  comportamiento: "Comportamiento esperado", audiencia: "Audiencia", comunicacion: "Estilo de comunicación",
  contenido: "Contenido e interacciones", intencion: "Intención comercial", restricciones: "Lineamientos y restricciones",
} as const;

export const camposPilarFijo = { comunicacion: "Cómo habla la marca", contenido: "Qué publica", restricciones: "Qué evita" } as const;
export const limitePilarFijo = 300;

export const limitesPilar = { cantidad: 8, nombre: 100, descripcion: 600, objetivo: 600, temas: 6, tema: 160 };

function texto(maximo: number) {
  return z.string().trim().max(maximo, `Máximo ${maximo} caracteres.`)
    .refine((valor) => !valor.includes("\0"), "Quita los caracteres no válidos.");
}

const camposSchema = Object.fromEntries(camposMarca.map((campo) => [
  campo, texto(limitesMarca[campo]).default(""),
])) as Record<CampoMarca, z.ZodDefault<z.ZodString>>;

export const pilarSchema = z.strictObject({
  fijo: z.literal(true).optional(),
  redes: z.array(z.enum(redesSociales)).max(redesSociales.length)
    .refine((redes) => new Set(redes).size === redes.length, "Selecciona cada canal una sola vez.").optional(),
  comportamiento: texto(600).optional(), audiencia: texto(600).optional(), comunicacion: texto(600).optional(),
  contenido: texto(600).optional(), intencion: texto(600).optional(), restricciones: texto(600).optional(),
  nombre: texto(limitesPilar.nombre).min(1, "Escribe un nombre para el pilar."),
  descripcion: texto(limitesPilar.descripcion).default(""),
  objetivo: texto(limitesPilar.objetivo).default(""),
  temas: z.array(texto(limitesPilar.tema).min(1))
    .max(limitesPilar.temas, `Máximo ${limitesPilar.temas} temas por pilar.`).default([]),
}).refine(({ fijo, redes, nombre, comunicacion, contenido, restricciones }) =>
  !fijo || (redes?.length === 1 && redes[0] === nombre &&
    [comunicacion, contenido, restricciones].every((valor) => (valor?.length ?? 0) <= limitePilarFijo)),
"Cada pilar fijo corresponde a una red y cada campo admite hasta 300 caracteres.");

export const perfilMarcaSchema = z.strictObject({
  ...camposSchema,
  identidadVisual: identidadVisualSchema.prefault({}),
  pilares: z.array(pilarSchema).max(limitesPilar.cantidad + redesSociales.length)
    .refine((pilares) => {
      const fijos = pilares.filter((pilar) => pilar.fijo);
      return pilares.length - fijos.length <= limitesPilar.cantidad &&
        new Set(fijos.map(({ nombre }) => nombre)).size === fijos.length;
    }, "Cada red admite un solo pilar fijo.").default([]),
});

export const guardarPerfilSchema = z.strictObject({
  revision: z.uuid().nullable(),
  datos: perfilMarcaSchema.extend({ identidadVisual: identidadVisualSchema.optional() }),
});

export type DatosPerfilMarca = z.output<typeof perfilMarcaSchema>;
export type PilarMarca = z.output<typeof pilarSchema>;

export type ResultadoGuardarPerfil =
  | { estado: "guardado"; revision: string; actualizadaEn: string }
  | { estado: "invalido"; errores: Record<string, string> }
  | { estado: "conflicto" | "cuenta" | "error" };

export function erroresDePerfil(error: z.ZodError) {
  const errores: Record<string, string> = {};
  for (const issue of error.issues) {
    const ruta = issue.path.join(".");
    if (!Object.hasOwn(errores, ruta)) errores[ruta] = issue.message;
  }
  return errores;
}
