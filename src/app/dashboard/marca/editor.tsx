"use client";

import { useState, useTransition, type FormEvent } from "react";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Campo, atributoError } from "./campo";
import { EditorVisual } from "./editor-visual";
import {
  erroresDePerfil, guardarPerfilSchema, limitesMarca, limitePilarFijo, camposPilarFijo, redesSociales,
  type RedSocial,
  type CampoMarca, type DatosPerfilMarca, type ResultadoGuardarPerfil,
} from "@/lib/marca/validacion";

const secciones: { id: string; titulo: string; campos: [CampoMarca, string][] }[] = [
  { id: "identidad", titulo: "Identidad", campos: [
    ["nombre", "Nombre comercial"], ["sector", "Sector o industria"], ["descripcion", "Descripción de la marca"],
    ["productosServicios", "Productos y servicios"], ["propuestaValor", "Propuesta de valor"],
  ] },
  { id: "audiencia", titulo: "Audiencia", campos: [
    ["publicoObjetivo", "Público objetivo"], ["necesidades", "Necesidades"], ["intereses", "Intereses"],
    ["problemas", "Problemas que busca resolver"],
  ] },
  { id: "comunicacion", titulo: "Comunicación", campos: [
    ["personalidad", "Personalidad de marca"], ["tono", "Tono de comunicación"], ["valores", "Valores de marca"],
    ["expresionesPreferidas", "Expresiones preferidas"], ["expresionesEvitar", "Expresiones que deben evitarse"],
  ] },
  { id: "estrategia", titulo: "Estrategia", campos: [
    ["objetivos", "Objetivos de comunicación"], ["diferenciadores", "Diferenciadores"],
  ] },
];

type CampoPilar = keyof typeof camposPilarFijo;
type PilarFijo = Record<CampoPilar, string>;
const camposPilar = Object.entries(camposPilarFijo) as [CampoPilar, string][];
const pilarVacio: PilarFijo = { comunicacion: "", contenido: "", restricciones: "" };
const fecha = new Intl.DateTimeFormat("es-CO", {
  dateStyle: "medium", timeStyle: "short", timeZone: "America/Bogota",
});

export function EditorMarca({ inicial, revisionInicial, fechaInicial, guardarAction }: {
  inicial: DatosPerfilMarca; revisionInicial: string | null; fechaInicial: string | null;
  guardarAction: (entrada: unknown) => Promise<ResultadoGuardarPerfil>;
}) {
  const [revision, setRevision] = useState(revisionInicial);
  const [actualizadaEn, setActualizadaEn] = useState(fechaInicial);
  const [datos, setDatos] = useState(inicial);
  const [red, seleccionarRed] = useState<RedSocial>("Instagram");
  const [pilares, setPilares] = useState<Partial<Record<RedSocial, PilarFijo>>>(() =>
    Object.fromEntries(inicial.pilares.flatMap((pilar) =>
      pilar.fijo && pilar.redes?.[0] ? [[pilar.redes[0], {
        comunicacion: pilar.comunicacion ?? "", contenido: pilar.contenido ?? "", restricciones: pilar.restricciones ?? "",
      }]] : [])));
  const [resultado, setResultado] = useState<ResultadoGuardarPerfil | null>(null);
  const [pendiente, iniciarGuardado] = useTransition();
  const errores = resultado?.estado === "invalido" ? resultado.errores : {};
  const conflicto = resultado?.estado === "conflicto" || resultado?.estado === "cuenta";

  const faltantes = secciones.filter(({ campos }) => campos.some(([campo]) => !datos[campo].trim()));

  const visual = datos.identidadVisual;
  const visualPendiente = !Object.values(visual.logotipo).some((valor) => valor?.trim())
    || !visual.paleta.length || !visual.tipografias.length
    || !Object.values(visual.estilo).some((valor) => valor?.trim())
    || !Object.values(visual.lineamientos).some((valor) => valor?.trim());

  function guardarCambios(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pendiente || conflicto) return;
    const entrada = guardarPerfilSchema.safeParse({
      revision,
      datos: { ...datos, pilares: [
        ...datos.pilares.filter((pilar) => !pilar.fijo),
        ...redesSociales.flatMap((nombre) => {
          const pilar = pilares[nombre];
          return pilar && Object.values(pilar).some((valor) => valor.trim())
            ? [{ ...pilar, fijo: true, nombre, redes: [nombre] }] : [];
        }),
      ] },
    });
    if (!entrada.success) {
      setResultado({ estado: "invalido", errores: erroresDePerfil(entrada.error) });
      return;
    }
    iniciarGuardado(async () => {
      setResultado(null);
      try {
        const guardado = await guardarAction(entrada.data);
        if (guardado.estado === "guardado") {
          setRevision(guardado.revision);
          setActualizadaEn(guardado.actualizadaEn);
        }
        setResultado(guardado);
      } catch {
        setResultado({ estado: "error" });
      }
    });
  }

  const mensaje = resultado?.estado === "guardado" ? "Perfil guardado."
    : resultado?.estado === "invalido" ? "Revisa los campos marcados antes de guardar."
    : resultado?.estado === "conflicto" ? "Hay una versión más reciente del perfil. Tus cambios siguen en el formulario."
    : resultado?.estado === "cuenta" ? "Cambió la cuenta activa o venció la sesión. Revisa la cuenta antes de continuar."
    : resultado?.estado === "error" ? "No se pudo guardar el perfil. Intenta de nuevo." : null;

  return (
    <form onSubmit={guardarCambios} className="space-y-4">
      <Card className="border border-white/10 bg-zinc-900 text-zinc-100 ring-0">
        <CardContent className="space-y-2">
          {!revision && <p className="text-sm text-zinc-300">Aún no hay un perfil. Completa lo que conozcas de la marca y guarda un borrador.</p>}
          {faltantes.length || visualPendiente ? (
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
              <span className="text-zinc-400">Secciones por completar</span>
              {faltantes.map(({ id, titulo }) => <a key={id} href={`#${id}`} className="rounded-md bg-violet-500/15 px-2 py-1 text-violet-200 hover:underline">{titulo}</a>)}
              {visualPendiente && <a href="#identidad-visual" className="rounded-md bg-violet-500/15 px-2 py-1 text-violet-200 hover:underline">Identidad visual</a>}
            </div>
          ) : <p className="text-sm text-emerald-300">Todas las secciones están completas.</p>}
        </CardContent>
      </Card>
      <fieldset disabled={pendiente} className="min-w-0 space-y-4">
        <legend className="sr-only">Datos del perfil</legend>
        {secciones.map(({ id, titulo, campos }) => (
          <Card key={id} id={id} className="scroll-mt-4 border border-white/10 bg-zinc-900 text-zinc-100 ring-0">
            <CardHeader><h2 className="text-lg font-semibold">{titulo}</h2></CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              {campos.map(([campo, etiqueta]) => {
                const error = errores[`datos.${campo}`];
                const props = {
                  ...atributoError(campo, error), value: datos[campo], maxLength: limitesMarca[campo],
                  onChange: (event: { target: { value: string } }) =>
                    setDatos({ ...datos, [campo]: event.target.value }),
                };
                return (
                  <Campo key={campo} id={campo} etiqueta={etiqueta} error={error}>
                    {limitesMarca[campo] <= 120 ? <Input {...props} /> : <Textarea {...props} rows={3} />}
                  </Campo>
                );
              })}
              {id === "estrategia" && (
                <div className="space-y-3 border-t border-white/10 pt-4 sm:col-span-2">
                  <h3 className="font-medium">Pilares por red</h3>
                  <div role="group" aria-label="Red del pilar" className="flex flex-wrap gap-2">
                    {redesSociales.map((canal) => <Button key={canal} type="button" variant={red === canal ? "default" : "outline"}
                      aria-pressed={red === canal} onClick={() => seleccionarRed(canal)}>{canal}</Button>)}
                  </div>
                  {Object.keys(errores).some((campo) => campo.startsWith("datos.pilares")) &&
                    <p className="text-sm text-red-300">Revisa los textos de los pilares. Cada campo admite hasta 300 caracteres.</p>}
                  <div className="grid gap-3 lg:grid-cols-3">
                    {camposPilar.map(([campo, etiqueta]) => {
                      const id = "pilar-" + campo;
                      return <Campo key={id} id={id} etiqueta={etiqueta}>
                        <Textarea id={id} value={pilares[red]?.[campo] ?? ""} maxLength={limitePilarFijo} rows={3}
                          onChange={(event) => {
                            const valor = event.target.value;
                            setPilares((actual) => ({ ...actual, [red]: { ...(actual[red] ?? pilarVacio), [campo]: valor } }));
                          }} />
                      </Campo>;
                    })}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
        <EditorVisual identidad={visual} errores={errores} cambiar={(identidadVisual, cambioDeLista) => {
          setDatos((actual) => ({ ...actual, identidadVisual }));
          if (cambioDeLista && resultado?.estado === "invalido") setResultado(null);
        }} />
      </fieldset>
      <div className="sticky bottom-0 z-10 flex flex-col gap-3 rounded-xl border border-white/10 bg-zinc-950/95 p-3 shadow-lg sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1 text-sm">
          {actualizadaEn && <p className="text-xs text-zinc-400">Último guardado · {fecha.format(new Date(actualizadaEn))}</p>}
          {mensaje && <p role={resultado?.estado === "guardado" ? "status" : "alert"}
            className={resultado?.estado === "guardado" ? "text-emerald-300" : "text-red-300"}>{mensaje}</p>}
        </div>
        {conflicto ? (
          <Button type="button" variant="outline" onClick={() => window.location.reload()}>Descartar borrador y recargar</Button>
        ) : (
          <Button type="submit" disabled={pendiente}><Save aria-hidden />{pendiente ? "Guardando…" : "Guardar perfil"}</Button>
        )}
      </div>
    </form>
  );
}
