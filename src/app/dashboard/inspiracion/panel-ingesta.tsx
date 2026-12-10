"use client";

import { useEffect, useEffectEvent, useState, useTransition, type FormEvent } from "react";
import { formatos } from "../analitica/presentacion";
import { FormularioCaptura } from "../formulario-captura";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { MAX_BYTES_JSON, MAX_KIB_JSON, MENSAJE_ARCHIVO_JSON } from "@/lib/inspiracion/contrato-ingesta";
import type { RespuestaIngesta } from "@/lib/inspiracion/corridas";
import type { crearIngestasCompetidor } from "@/lib/inspiracion/ingestas";

const fecha = new Intl.DateTimeFormat("es-CO", { dateStyle: "medium", timeStyle: "short", timeZone: "America/Bogota" });

export function PanelIngesta({ competidor, resumen, pagina, configurar, importarAction, apifyAction }: {
  competidor: { id: string; username: string; nombre: string | null; activo: boolean; tipo: "competidor" | "referente" };
  resumen: Awaited<ReturnType<ReturnType<typeof crearIngestasCompetidor>["consultar"]>>;
  pagina: number; configurar: { limite: number; maxUsd: number } | null;
  importarAction: (form: FormData) => Promise<RespuestaIngesta>;
  apifyAction: (entrada: unknown) => Promise<RespuestaIngesta>;
}) {
  const [pendiente, iniciar] = useTransition();
  const [respuesta, setRespuesta] = useState<RespuestaIngesta>();
  const [seguimiento, setSeguimiento] = useState<{ id: string; vence: number }>();
  const consultarApify = useEffectEvent((id: string) => apifyAction({ tipo: "consultar", id }));

  useEffect(() => {
    if (!seguimiento) return;
    const { id, vence } = seguimiento;
    let cancelado = false;
    let espera = setTimeout(() => void consultar(), 3000);

    async function consultar() {
      try {
        const estado = await consultarApify(id);
        if (cancelado) return;
        if (estado.corridaPendiente && Date.now() < vence) {
          espera = setTimeout(() => void consultar(), 5000);
          return;
        }
        setRespuesta(estado.corridaPendiente
          ? { ok: true, mensaje: "Apify sigue trabajando. Pulsa Reanudar seguimiento para continuar." }
          : estado);
      } catch {
        if (cancelado) return;
        setRespuesta({ ok: false, mensaje: "Se interrumpió el seguimiento. Puedes reanudarlo sin iniciar otra corrida." });
      }
      setSeguimiento(undefined);
    }

    return () => { cancelado = true; clearTimeout(espera); };
  }, [seguimiento]);

  function ejecutar(operacion: () => Promise<RespuestaIngesta>) {
    if (pendiente) return;
    setSeguimiento(undefined);
    setRespuesta(undefined);
    iniciar(async () => {
      try {
        const estado = await operacion();
        if (estado.corridaPendiente) setSeguimiento({ id: estado.corridaPendiente, vence: Date.now() + 150_000 });
        else setRespuesta(estado);
      }
      catch { setRespuesta({ ok: false, mensaje: "No se pudo completar la operación." }); }
    });
  }
  function archivo(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const seleccionado = form.get("archivo");
    if (!(seleccionado instanceof File) || !seleccionado.size || seleccionado.size > MAX_BYTES_JSON) {
      setRespuesta({ ok: false, mensaje: MENSAJE_ARCHIVO_JSON });
      return;
    }
    ejecutar(() => importarAction(form));
  }
  const corrida = resumen.corrida ?? (seguimiento ? { id: seguimiento.id, tieneRun: true } : null);
  const ultima = resumen.historial.find(({ finalizadaEn }) => finalizadaEn)?.finalizadaEn;
  const conteos = respuesta?.resultado;
  const enlace = (n: number) => `?competidor=${competidor.id}&pagina=${n}`;

  return <div className="space-y-4">
    <header className="space-y-1">
      <p className="text-sm text-violet-300">{competidor.tipo === "competidor" ? "Competidor" : "Referente de inspiración"}</p>
      <h2 className="text-xl font-semibold">{competidor.nombre || `@${competidor.username}`}</h2>
      <p className="text-sm text-zinc-400">{resumen.total} publicaciones · {ultima ? `Última ingesta finalizada el ${fecha.format(ultima)}` : "Sin ingestas finalizadas"}</p>
    </header>
    <div className="space-y-3">
      <Card className="border border-white/10 bg-zinc-900 text-zinc-100">
        <CardHeader><h3 className="font-semibold">Traer publicaciones de Instagram</h3></CardHeader>
        <CardContent className="space-y-3 text-sm">
          {corrida && <div className="flex flex-wrap gap-2">
            {!seguimiento && <Button variant="outline" disabled={pendiente} onClick={() => ejecutar(() => apifyAction({ tipo: "consultar", id: corrida.id }))}>Reanudar seguimiento</Button>}
            {corrida.tieneRun && <Button variant="ghost" disabled={pendiente} onClick={() => ejecutar(() => apifyAction({ tipo: "cancelar", id: corrida.id }))}>Cancelar corrida</Button>}
          </div>}
          {configurar && competidor.activo && !corrida ?
            <FormularioCaptura {...configurar} pendiente={pendiente} capturar={(limite) =>
              ejecutar(() => apifyAction({ tipo: "iniciar", confirmada: true, limite, maxUsd: configurar.maxUsd }))} />
            : !corrida && <p className="text-zinc-400">{competidor.activo ? "La ejecución manual no está habilitada en el servidor." : "Activa la cuenta para iniciar una corrida."}</p>}
          {seguimiento && <p role="status" className="text-zinc-300">Consultando Apify. Las publicaciones se guardarán al terminar.</p>}
        </CardContent>
      </Card>
      <details className="rounded-lg border border-white/10 bg-zinc-900 p-4 text-sm">
        <summary className="cursor-pointer font-medium">Importar un archivo existente</summary>
        <form onSubmit={archivo} className="mt-3 space-y-3">
          <label className="grid gap-1">JSON de Apify (máximo {MAX_KIB_JSON} KiB)
            <Input name="archivo" type="file" accept=".json,application/json" required disabled={pendiente || !!seguimiento} />
          </label>
          <Button type="submit" disabled={pendiente || !!seguimiento}>Importar JSON</Button>
        </form>
      </details>
    </div>
    {pendiente && <p role="status" className="text-sm text-zinc-300">Procesando…</p>}
    {respuesta && <div role={respuesta.ok ? "status" : "alert"} className={respuesta.ok ? "text-sm text-emerald-300" : "text-sm text-red-300"}>
      <p>{respuesta.mensaje}</p>
      {conteos && <>
        <p>{conteos.repetida ? "Ingesta reutilizada · " : ""}{conteos.insertadas} nuevas · {conteos.actualizadas} actualizadas · {conteos.rechazadas} rechazadas.</p>
        {!!conteos.detalle.length && <details className="mt-1">
          <summary>Ver filas rechazadas</summary>
          <ul>{conteos.detalle.map((fila) => <li key={fila.fila}>Fila {fila.fila} · {fila.motivo}</li>)}</ul>
        </details>}
      </>}
    </div>}
    <Card className="border border-white/10 bg-zinc-900 text-zinc-100">
      <CardHeader><h3 className="font-semibold">Últimas ingestas</h3></CardHeader>
      <CardContent>
        {resumen.historial.length ? <ul className="space-y-2 text-sm">{resumen.historial.map((item) => <li key={item.id}>
          <p>{fecha.format(item.iniciadaEn)} · {item.origen === "archivo" ? "Archivo" : "Apify"} · {item.estado.replace("_", " ")}</p>
          <p className="text-zinc-400">{item.procesadas} procesadas · {item.errores} errores{item.mensaje && ` · ${item.mensaje}`}</p>
        </li>)}</ul> : <p className="text-sm text-zinc-400">Aún no hay ingestas.</p>}
      </CardContent>
    </Card>
    <Card className="border border-white/10 bg-zinc-900 text-zinc-100">
      <CardHeader><h3 className="font-semibold">Publicaciones importadas</h3></CardHeader>
      <CardContent className="space-y-3">
        {resumen.listado.length ? <ul className="divide-y divide-white/10 text-sm">{resumen.listado.map((post) => <li key={post.id} className="space-y-1 py-2">
          <p className="text-sm text-zinc-400">{formatos[post.tipo].nombre} · {fecha.format(post.fecha)}</p>
          <p className="break-words text-zinc-300">{post.caption?.trim() || "Sin descripción"}</p>
          <a href={post.url} target="_blank" rel="noopener noreferrer" className="text-violet-200 underline">Ver en Instagram</a>
          <p className="text-zinc-400">Me gusta {post.likes ?? "Sin datos"} · Reproducciones {post.reproducciones ?? "Sin datos"}</p>
        </li>)}</ul> : <p className="text-sm text-zinc-400">No hay publicaciones en esta página.</p>}
        <nav aria-label="Páginas de publicaciones" className="flex gap-3 text-sm text-violet-200">
          {pagina > 1 && <Link href={enlace(pagina - 1)}>Anterior</Link>}
          {pagina * 20 < resumen.total && <Link href={enlace(pagina + 1)}>Siguiente</Link>}
        </nav>
      </CardContent>
    </Card>
  </div>;
}
