import { leerPublicacionesSociales } from "@/lib/ingesta-social-servidor";
import { plataformaPublica } from "@/lib/ingesta-social";
import "server-only";

import { leerConfiguracionIa } from "@/lib/configuracion-ia/servidor";
import { db } from "@/db";
import { conBaseTransaccional } from "@/db/transacciones";
import { getCuentaActiva } from "@/lib/accounts/active-account";
import { crearRepositorioIdeas } from "./repositorio";
import { construirContextoIdeas } from "./contexto";
import { configurarIdeas } from "./proveedor-ideas";
import { crearGeneradorIdeas } from "./generador";
import { crearReservasIdeas } from "./reservas";
import { crearRepositorioEvaluaciones } from "./evaluaciones";
import type { RedSocial } from "@/lib/marca/validacion";
import { solicitarIdeas } from "./solicitud";

export async function contextoIdeasDeCuentaActiva(intervalo?: unknown) {
  const cuenta = await getCuentaActiva();
  if (!cuenta) return null;
  return contextoIdeasDeCuenta(cuenta.id, intervalo);
}

async function contextoIdeasDeCuenta(cuentaId: string, intervalo?: unknown, configuracion?: Record<string, string | undefined>, red?: RedSocial) {
  const variables = configuracion ?? (await leerConfiguracionIa("ideas")).variables;
  return construirContextoIdeas(db, cuentaId, intervalo, {
    red,
    limites: Object.fromEntries(Object.entries({
      propias: variables.IDEAS_CONTEXT_MAX_OWN, competidoras: variables.IDEAS_CONTEXT_MAX_COMPETITORS,
      caption: variables.IDEAS_CONTEXT_MAX_CAPTION,
      bytes: variables.IDEAS_CONTEXT_MAX_BYTES,
    }).filter(([, valor]) => valor !== undefined).map(([campo, valor]) => [campo, Number(valor)])),
  });
}

export async function generarIdeasDeCuentaActiva(entrada: unknown, cuentaEsperada?: string,
  configuracion?: Record<string, string | undefined>,
) {
  const cuenta = await getCuentaActiva();
  if (!cuenta || (cuentaEsperada !== undefined && cuenta.id !== cuentaEsperada)) return { estado: "sin_cuenta" as const };
  const variables = configuracion ?? (await leerConfiguracionIa("ideas")).variables;
  const { motor, limiteDiario, maxPorSolicitud } = configurarIdeas(variables);
  const solicitud = solicitarIdeas.parse(entrada);
  if (solicitud.cantidad > maxPorSolicitud) return { estado: "limite_cantidad" as const, maxPorSolicitud };
  return crearGeneradorIdeas({
    reservar: (...args) => conBaseTransaccional((tx) => crearReservasIdeas(tx, cuenta.id).reservar(...args)),
    finalizar: (...args) => conBaseTransaccional((tx) => crearReservasIdeas(tx, cuenta.id).finalizar(...args)),
  }, motor, limiteDiario, (intervalo) => contextoIdeasDeCuenta(cuenta.id, intervalo, variables, solicitud.red),
  crearRepositorioEvaluaciones(db, cuenta.id).preferenciasEditoriales,
  async () => {
    const plataforma = plataformaPublica.safeParse(solicitud.red?.toLowerCase()).data;
    if (solicitud.red && !plataforma) return [];
    return (await leerPublicacionesSociales(cuenta.id, { plataforma, limite: 4 }))
      .map(({ plataforma, rol, publicacion }) => ({ plataforma, rol, formato: publicacion.tipo,
        textoNoConfiable: publicacion.texto?.slice(0, 130) }));
  })(solicitud);
}

export async function bancoIdeasDeCuentaActiva() {
  const cuenta = await getCuentaActiva();
  if (!cuenta) return null;
  return {
    ...crearRepositorioIdeas(db, cuenta.id),
    guardarGeneracion: (entrada: unknown) => conBaseTransaccional((tx) =>
      crearRepositorioIdeas(tx, cuenta.id).guardarGeneracion(entrada)),
  };
}
