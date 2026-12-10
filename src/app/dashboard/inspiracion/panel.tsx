"use client";

import { useState, useTransition, type FormEvent } from "react";
import Link from "next/link";
import { ArrowUpRight, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { mensajesCompetidor, perfilInstagram, type EstadoCompetidor } from "@/lib/inspiracion/contrato";

type Registro = { id: string; username: string; url: string; nombre: string | null; descripcion: string | null;
  activo: boolean; tipo: "competidor" | "referente"; revision: string };

export function PanelInspiracion({ registros, redesPorMarca, guardarAction }: {
  registros: Registro[]; redesPorMarca: Record<string, string[]>; guardarAction: (entrada: unknown) => Promise<EstadoCompetidor>;
}) {
  const [editor, setEditor] = useState<Registro | "nuevo" | null>(null);
  const [resultado, setResultado] = useState<EstadoCompetidor>();
  const [pendiente, iniciar] = useTransition();
  const [tipo, filtrar] = useState<Registro["tipo"]>("competidor");
  const [pagina, cambiarPagina] = useState(1);
  const filtrados = registros.filter((fila) => fila.tipo === tipo);
  const paginaVisible = Math.min(pagina, Math.max(1, Math.ceil(filtrados.length / 12)));
  const activos = registros.filter(({ activo }) => activo).length;
  const registro = editor && editor !== "nuevo" ? editor : null;

  function enviar(entrada: unknown) {
    if (pendiente) return;
    setResultado(undefined);
    iniciar(async () => {
      try {
        const estado = await guardarAction(entrada);
        setResultado(estado);
        if (estado === "guardado") setEditor(null);
      } catch {
        setResultado("error");
      }
    });
  }

  function guardar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const perfil = form.get("perfil");
    if (!perfilInstagram.safeParse(perfil).success) {
      setResultado("invalido");
      return;
    }
    const datos = { perfil, nombre: form.get("nombre"), descripcion: form.get("descripcion"), activo: form.has("activo"), tipo: form.get("tipo") };
    enviar(registro ? { accion: "editar", id: registro.id, revision: registro.revision, datos } : { accion: "crear", datos });
  }

  function abrir(seleccion: Registro | "nuevo" | null) {
    setResultado(undefined);
    setEditor(seleccion);
  }

  return <div className="space-y-4">
    <Card className="border border-white/10 bg-zinc-900 text-zinc-100 ring-0">
      <CardHeader className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold">Competidores y referentes</h2>
          <p className="mt-1 text-sm text-zinc-400" aria-live="polite">{activos} activas en total</p>
        </div>
        <Button onClick={() => abrir("nuevo")} disabled={pendiente || editor === "nuevo"}><Plus aria-hidden /> {tipo === "competidor" ? "Agregar competidor" : "Agregar referente"}</Button>
      </CardHeader>
      {resultado && <CardContent>
        <p role={resultado === "guardado" ? "status" : "alert"} className={resultado === "guardado" ? "text-emerald-300" : "text-red-300"}>
          {mensajesCompetidor[resultado]}
        </p>
      </CardContent>}
    </Card>
    {editor && <Card className="border border-white/10 bg-zinc-900 text-zinc-100 ring-0">
      <CardHeader><h2 className="font-semibold">{registro ? "Editar cuenta" : "Agregar cuenta"}</h2></CardHeader>
      <CardContent>
        <form onSubmit={guardar} key={registro?.id ?? "nuevo"}>
          <fieldset disabled={pendiente} className="grid min-w-0 gap-3 sm:grid-cols-2">
            <label className="grid gap-1 text-sm">Usuario o URL de Instagram
              <Input name="perfil" defaultValue={registro?.username} maxLength={512} required placeholder="@marca" />
            </label>
            <label className="grid gap-1 text-sm">Nombre visible (opcional)
              <Input name="nombre" defaultValue={registro?.nombre ?? ""} maxLength={100} />
            </label>
            <label className="grid gap-1 text-sm sm:col-span-2">Motivo de seguimiento (opcional)
              <Textarea name="descripcion" rows={3} defaultValue={registro?.descripcion ?? ""} maxLength={500} />
            </label>
            <label className="grid gap-1 text-sm">Tipo de cuenta
              <select name="tipo" defaultValue={registro?.tipo ?? tipo} className="rounded-md border bg-zinc-950 p-2"><option value="competidor">Competidor</option><option value="referente">Referente de inspiración</option></select>
            </label>
            <label className="flex items-center gap-2 text-sm sm:col-span-2">
              <input type="checkbox" name="activo" defaultChecked={registro?.activo ?? true} /> Activo
            </label>
            <div className="flex flex-wrap gap-2 sm:col-span-2">
              <Button type="submit">{pendiente ? "Guardando…" : "Guardar cuenta"}</Button>
              <Button type="button" variant="ghost" onClick={() => abrir(null)}>Cancelar</Button>
            </div>
          </fieldset>
        </form>
      </CardContent>
    </Card>}
    <nav aria-label="Tipos de cuentas de Inspiración" className="flex flex-wrap gap-2">
      {([["competidor", "Competidores"], ["referente", "Inspiración"]] as const).map(([valor, etiqueta]) => (
        <Button key={valor} type="button" variant={tipo === valor ? "default" : "outline"} aria-pressed={tipo === valor}
          onClick={() => { filtrar(valor); abrir(null); cambiarPagina(1); }}>{etiqueta}</Button>
      ))}
    </nav>
    <h2 className="text-xl font-semibold">{tipo === "competidor" ? "Competidores" : "Inspiración"}</h2>
    {filtrados.length === 0 ? <p className="rounded-lg border border-white/10 p-4 text-sm text-zinc-400">
      Todavía no hay cuentas en esta subsección.
    </p> : <ul className="grid gap-3 md:grid-cols-2">
      {filtrados.slice((paginaVisible - 1) * 12, paginaVisible * 12).map((item) => <li key={item.id}>
        <Card className="h-full border border-white/10 bg-zinc-900 text-zinc-100 ring-0">
          <CardContent className="space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                {item.nombre && <h3 className="break-words font-semibold">{item.nombre}</h3>}
                <a href={item.url} target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 break-all text-sm text-violet-200 hover:underline">
                  <span className={item.nombre ? undefined : "font-semibold"}>@{item.username}</span><ArrowUpRight aria-hidden className="size-3.5 shrink-0" />
                </a>
              </div>
              <span className={item.activo ? "text-xs text-emerald-300" : "text-xs text-zinc-400"}>{item.activo ? "Activo" : "Inactivo"}</span>
            </div>
            {item.descripcion && <p className="whitespace-pre-wrap break-words text-sm text-zinc-300">{item.descripcion}</p>}
            <p className="text-xs text-zinc-400">{item.tipo === "competidor" ? "Competidor" : "Referente de inspiración"}</p>
            {!!redesPorMarca[item.id]?.length && <ul className="flex flex-wrap gap-2 text-xs text-zinc-300">
              {redesPorMarca[item.id].map((perfil) => <li key={perfil} className="rounded border border-white/10 px-2 py-1">{perfil}</li>)}
            </ul>}
            <div className="flex flex-wrap gap-2">
              <Button asChild variant="outline" size="sm"><Link href={`/dashboard/inspiracion?competidor=${item.id}`}>Publicaciones y redes</Link></Button>
              <Button variant="outline" size="sm" disabled={pendiente} onClick={() => abrir(item)}>Editar</Button>
              {item.activo && <Button size="sm" variant="ghost" disabled={pendiente} onClick={() =>
                enviar({ accion: "desactivar", id: item.id, revision: item.revision })}>Desactivar</Button>}
            </div>
          </CardContent>
        </Card>
      </li>)}
    </ul>}
    {filtrados.length > 12 && <nav className="flex items-center gap-3" aria-label="Páginas de cuentas"><Button disabled={paginaVisible === 1} onClick={() => cambiarPagina(paginaVisible - 1)}>Anterior</Button><span>Página {paginaVisible}</span><Button disabled={paginaVisible * 12 >= filtrados.length} onClick={() => cambiarPagina(paginaVisible + 1)}>Siguiente</Button></nav>}
  </div>;
}
