import { Suspense } from "react";
import type { ReactNode } from "react";
import { connection } from "next/server";
import { NavegacionDashboard } from "./navegacion";

import AccountSelector from "@/lib/accounts/account-selector";
import { getCuentas } from "@/lib/accounts/get-accounts";
import { getCuentaActiva } from "@/lib/accounts/active-account";

async function DashboardAccountSelector() {
  await connection();

  const datos = await Promise.all([
    getCuentas(),
    getCuentaActiva(),
  ]).catch(() => null);
  if (!datos) {
    return <p role="alert" className="text-sm text-zinc-400">No se pudieron cargar las cuentas. Recarga para reintentar.</p>;
  }
  const [cuentas, cuentaActiva] = datos;

  return (
    <AccountSelector
      cuentas={cuentas}
      cuentaActivaId={cuentaActiva?.id ?? null}
    />
  );
}

export default function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <header className="border-b border-white/10 bg-zinc-950">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-5 sm:px-6">
          <div className="space-y-2">
            <p className="text-lg font-semibold text-white">Asistente de marca</p>
            <NavegacionDashboard />
          </div>

          <div className="w-full sm:w-64">
            <Suspense
              fallback={
                <div className="rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-zinc-500">
                  Cargando cuentas…
                </div>
              }
            >
              <DashboardAccountSelector />
            </Suspense>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl px-4 py-7 sm:px-6 sm:py-10">
        {children}
      </main>
    </div>
  );
}
