import "server-only";

import { createHash } from "node:crypto";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { configuracionIa } from "@/db/schema";
import { camposEfectivos, modulosIa, type ModuloIa } from "./campos";

export async function leerConfiguracionIa(modulo: ModuloIa) {
  const [fila] = await db.select().from(configuracionIa).where(eq(configuracionIa.modulo, modulo));
  const valores = Object.fromEntries(modulosIa[modulo].campos.flatMap(({ clave }) =>
    typeof fila?.valores[clave] === "string" ? [[clave, fila.valores[clave]]] : []));
  const variables = { ...process.env, ...valores };
  const efectivos = camposEfectivos(modulo, variables);
  return { variables, valores: efectivos, revision: fila?.revision ?? "",
    huella: createHash("sha256").update(JSON.stringify(efectivos)).digest("hex") };
}
