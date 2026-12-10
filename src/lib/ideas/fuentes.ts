import { z } from "zod";

const texto = (maximo: number) => z.string().trim().min(1).max(maximo).refine((valor) => !valor.includes("\0"));
const urlFuente = z.url({ protocol: /^https$/ }).max(2048).transform((valor) => new URL(valor))
  .refine((url) => !url.username && !url.password)
  .transform((url) => url.href).pipe(z.string().max(2048));

export const fuenteHistorica = z.strictObject({
  titulo: texto(200), url: urlFuente,
  sitio: texto(120).optional(),
  publicadaEl: z.iso.date().refine((valor) => !valor.startsWith("0000")).optional(),
});

export const usoIdeas = z.strictObject({
  tokensEntrada: z.number().int().min(0).max(2_147_483_647).optional(),
  tokensSalida: z.number().int().min(0).max(2_147_483_647).optional(),
  costoEstimadoUsd: z.number().min(0).max(999_999).optional(),
});

