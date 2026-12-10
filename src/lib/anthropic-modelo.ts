import { z } from "zod";

export const modeloAnthropic = z.string().trim().regex(/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,127}$/);

export function proveedorClaude(variables: Record<string, string | undefined>) {
  const permitido = variables.VERCEL === "1" ? z.literal("anthropic") : z.enum(["mock", "anthropic"]);
  return z.string().trim().pipe(permitido).prefault("anthropic");
}
