"use client";
import { useActionState } from "react";
import type { gestionarPerfilSocial } from "./acciones-sociales";

const control = "min-w-0 rounded-md border bg-zinc-950 px-3 py-2";
const boton = "rounded-md bg-violet-700 px-3 py-2 font-medium text-white disabled:opacity-50";
type Respuesta = Awaited<ReturnType<typeof gestionarPerfilSocial>>;
type Props = { accion: (prev: Respuesta | null, datos: FormData) => Promise<Respuesta> };

export function FormularioSocial({ accion, perfil, pendientes }: Props & {
  perfil?: { id: string; maxUsd: number }; pendientes?: { id: string; etiqueta: string }[];
}) {
  const [resultado, ejecutar, pendiente] = useActionState(accion, null);
  return <form action={ejecutar} className="space-y-2">
    <fieldset disabled={pendiente} className="flex flex-wrap items-end gap-3">
      <input type="hidden" name="accion" value={perfil ? "capturar" : pendientes ? "asignar" : "agregar"} />
      {perfil ? <>
        <input type="hidden" name="perfil" value={perfil.id} />
        <label className="grid gap-1">Cantidad
          <input className={control} name="cantidad" type="number" min={1} max={100} defaultValue={5} required />
        </label>
        <button className={boton}>{pendiente ? "Consultando Apify…" : "Traer publicaciones"}</button>
        <p className="self-center text-sm text-zinc-400">Tope por corrida USD {perfil.maxUsd.toFixed(2)}</p>
      </> : pendientes ? <>
        <label className="grid gap-1">Perfil ya importado
          <select name="perfil" className={control} defaultValue="" required>
            <option value="" disabled>Seleccionar perfil</option>
            {pendientes.map(({ id, etiqueta }) => <option key={id} value={id}>{etiqueta}</option>)}
          </select>
        </label>
        <button className={boton}>Vincular perfil existente</button>
      </> : <>
        <label className="grid gap-1">Plataforma
          <select name="plataforma" className={control}><option value="facebook">Facebook</option><option value="tiktok">TikTok</option>
            <option value="linkedin">LinkedIn</option><option value="x">X</option></select>
        </label>
        <label className="grid min-w-28 flex-1 gap-1">URL del perfil
          <input type="url" name="url" maxLength={500} className={control} required />
        </label>

        <button className={boton}>{pendiente ? "Guardando…" : "Vincular perfil"}</button>
      </>}
    </fieldset>
    {resultado && <p role={resultado.ok ? "status" : "alert"}>{resultado.mensaje}
      {resultado.costo != null && ` Costo reportado por Apify: USD ${resultado.costo.toFixed(5)}.`}</p>}
  </form>;
}
