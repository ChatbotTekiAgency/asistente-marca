"use server";

import { Pool } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import { revalidatePath } from "next/cache";
import { env } from "@/env";
import { getCuentaActiva } from "@/lib/accounts/active-account";
import { ejecutarMutacionCompetidor } from "@/lib/inspiracion/operacion";
import { crearRepositorioCompetencia } from "@/lib/inspiracion/repositorio";

export async function guardarCompetidor(cuentaEsperada: string, entrada: unknown) {
  const resultado = await ejecutarMutacionCompetidor(entrada, cuentaEsperada, getCuentaActiva, async (cuentaId, mutacion) => {
    const pool = new Pool({ connectionString: env.DATABASE_URL, connectionTimeoutMillis: 5_000 });
    try {
      return await crearRepositorioCompetencia(drizzle(pool), cuentaId).guardar(mutacion);
    } finally {
      await pool.end();
    }
  });
  if (resultado === "guardado") revalidatePath("/dashboard/inspiracion");
  return resultado;
}
