import { Suspense } from "react";
import { verifySession } from "@/lib/auth/session";
import { modulosIa, type ModuloIa } from "@/lib/configuracion-ia/campos";
import { leerConfiguracionIa } from "@/lib/configuracion-ia/servidor";
import { FormularioIa } from "./formulario";
import { FormularioSeguridad } from "./formulario-seguridad";
import { administracionDesbloqueada } from "@/lib/auth/clave-administrativa";

async function Ajustes() {
  if (!await verifySession()) return null;
  const modulos = Object.keys(modulosIa) as ModuloIa[];
  const ajustes = await (async () => {
    if (!await administracionDesbloqueada()) return false;
    return Promise.all(modulos.map(leerConfiguracionIa));
  })().catch(() => null);
  if (ajustes === false) return <FormularioSeguridad />;
  if (!ajustes) {
    return <p role="alert" className="text-red-300">No se pudo cargar la configuración de IA.</p>;
  }
  return <>
    {modulos.map((modulo, i) => <FormularioIa key={modulo} modulo={modulo}
      valores={ajustes[i].valores} revision={ajustes[i].revision} />)}
    <FormularioSeguridad cambio />
  </>;
}

export default function ConfiguracionIaPage() {
  return (
    <section className="space-y-4">
      <h1 className="text-3xl font-bold tracking-tight">Configuración de IA</h1>
      <p className="max-w-3xl text-sm text-zinc-400">Los cambios se aplican a todas las cuentas en las próximas solicitudes.
        Si cambias de modelo, revisa también las tarifas de entrada y salida usadas para estimar el costo.</p>
      <Suspense fallback={<p role="status">Cargando configuración…</p>}><Ajustes /></Suspense>
    </section>
  );
}
