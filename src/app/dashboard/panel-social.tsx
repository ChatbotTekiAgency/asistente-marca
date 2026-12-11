import type { ReactNode } from "react";
import Link from "next/link";
import { z } from "zod";
import { getCuentaActiva } from "@/lib/accounts/active-account";
import { claveFormatoSocial, formatoSocial, metricasPublicacionSocial } from "@/lib/analitica-social";
import { configuracionSocial, leerMuestraAnaliticaSocial, leerPerfilesSociales, leerPublicacionesSociales } from "@/lib/ingesta-social-servidor";
import { nombrePlataforma, plataformaPublica } from "@/lib/ingesta-social";
import { calcularEngagement } from "@/lib/instagram/engagement";
import { gestionarPerfilSocial } from "./acciones-sociales";
import { FormularioSocial } from "./formulario-social";
import { InformeSocial } from "./informe-social";
import { SelectorRedSocial } from "./selector-red-social";

const fecha = new Intl.DateTimeFormat("es-CO", { dateStyle: "short", timeZone: "America/Bogota" });

const numero = new Intl.NumberFormat("es-CO", { maximumFractionDigits: 2 });

export async function PanelSocial({ marcaExterna, busqueda, instagram }: {
  instagram: ReactNode;
  marcaExterna?: { id: string; nombre: string | null; username: string; tipo: "competidor" | "referente" }; busqueda?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const cuenta = await getCuentaActiva();
  if (!cuenta) return null;
  const externo = !!marcaExterna;
  const params = await busqueda;
  const plataforma = plataformaPublica.safeParse(params?.red).data;
  const red = plataforma ?? "instagram";
  const perfilSolicitado = z.uuid().safeParse(params?.perfilSocial).data;
  const dia = z.iso.date().refine((valor) => !valor.startsWith("0000"));
  const desde = dia.safeParse(params?.socialDesde).data;
  const hasta = dia.safeParse(params?.socialHasta).data;
  const tipos = ["video", "carrusel", "imagen", "texto", "otro"] as const;
  const tipo = z.enum(tipos).safeParse(params?.socialTipo).data;
  const perfiles = await leerPerfilesSociales(cuenta.id, externo);
  const accion = gestionarPerfilSocial.bind(null, cuenta.id, marcaExterna?.id ?? null);
  const ruta = externo ? "/dashboard/inspiracion" : "/dashboard/analitica";
  const visibles = perfiles.filter((dato) => dato.plataforma === red && (!marcaExterna || dato.competidorId === marcaExterna.id));
  const perfil = visibles.find((dato) => dato.id === perfilSolicitado)?.id ?? visibles[0]?.id;
  const filtros = { plataforma, externo, desde, hasta, tipo, competidorId: marcaExterna?.id };
  const [filas, muestra, ranking] = plataforma && perfil
    ? await Promise.all([leerPublicacionesSociales(cuenta.id, { ...filtros, perfil }),
      leerMuestraAnaliticaSocial(cuenta.id, { ...filtros, perfil }),
      externo ? [] : leerPublicacionesSociales(cuenta.id, { ...filtros, perfil, orden: "reacciones", limite: 5 })])
    : [[], [], []];
  const pendientes = perfiles.flatMap((dato) => dato.plataforma === red && dato.plataforma !== "instagram" && !dato.competidorId
    ? [{ id: dato.id, etiqueta: nombrePlataforma[dato.plataforma] + " · @" + dato.username }] : []);
  const enlace = (query: Record<string, string> = {}) => {
    const filtros = new URLSearchParams(query);
    if (marcaExterna) filtros.set("competidor", marcaExterna.id);
    return filtros.size ? ruta + "?" + filtros.toString() : ruta;
  };
  const usuarioInstagram = marcaExterna?.username ?? cuenta.username;
  const metricas = [
    ...metricasPublicacionSocial(red === "facebook" || red === "linkedin" ? "Reacciones" : "Me gusta"),
    { campo: "seguidores", etiqueta: "Seguidores" },
  ] as const;
  const metricasVisibles = metricas.filter(({ campo }) => filas.some(({ captura }) => captura?.[campo] != null));
  const mostrarEngagement = filas.some(({ captura }) => captura?.seguidores && captura.reacciones != null);
  return <section className="space-y-4 rounded-xl border p-4" aria-label="Perfiles sociales">
    <h2 className="text-lg font-semibold">{marcaExterna ? "Redes de " + (marcaExterna.nombre || "@" + marcaExterna.username) : "Perfiles sociales de la marca"}</h2>
    <SelectorRedSocial red={red} ruta={ruta} parametros={marcaExterna ? { competidor: marcaExterna.id } : {}}
      vinculadas={["instagram", ...perfiles.filter((p) => !marcaExterna || p.competidorId === marcaExterna.id).map((p) => p.plataforma)]} />
    {red === "instagram" && <>
      <div className="space-y-2 rounded-lg border p-3">
        <p className="text-sm font-medium">Perfil vinculado · @{usuarioInstagram}</p>
        <FormularioSocial key={usuarioInstagram} accion={accion} edicion={{ instagram: true, url: "https://www.instagram.com/" + usuarioInstagram + "/" }} />
      </div>
      {instagram}
    </>}
    {plataforma && visibles.length === 0 && <FormularioSocial key={plataforma} accion={accion} plataforma={plataforma} />}
    {marcaExterna && pendientes.length > 0 && <FormularioSocial key={"pendientes-" + red} accion={accion} pendientes={pendientes} />}
    {visibles.map((dato) => {
      if (dato.plataforma === "instagram") return null;
      const config = configuracionSocial(dato.plataforma);
      return <div key={dato.id} className="space-y-2 rounded-lg border p-3">
        <h3 className="font-medium"><Link className="text-violet-200" aria-current={perfil === dato.id ? "true" : undefined}
          href={enlace({ perfilSocial: dato.id, red: dato.plataforma })}>
          {nombrePlataforma[dato.plataforma]} · @{dato.username}</Link></h3>
        <p className="text-xs text-emerald-300">Perfil vinculado</p>
        <FormularioSocial key={dato.id + dato.url} accion={accion} edicion={{ id: dato.id, url: dato.url }} />
        {config ? <FormularioSocial accion={accion} perfil={{ id: dato.id, maxUsd: config.maxUsd }} />
          : <p className="text-sm text-zinc-400">La captura manual de Apify no está disponible en este entorno.</p>}
      </div>;
    })}
    {plataforma && visibles.length > 0 && <form action={ruta} className="flex flex-wrap items-end gap-3 text-sm">
      {marcaExterna && <input type="hidden" name="competidor" value={marcaExterna.id} />}
      {plataforma && <input type="hidden" name="red" value={plataforma} />}
      {perfil && <input type="hidden" name="perfilSocial" value={perfil} />}
      <label className="grid gap-1">Desde<input className="rounded border p-2" type="date" name="socialDesde" defaultValue={desde} /></label>
      <label className="grid gap-1">Hasta<input className="rounded border p-2" type="date" name="socialHasta" defaultValue={hasta} /></label>
      <label className="grid gap-1">Formato<select className="rounded border bg-zinc-950 p-2" name="socialTipo" defaultValue={tipo ?? ""}>
        <option value="">Todos</option>{tipos.map((valor) => <option key={valor} value={valor}>{formatoSocial[valor].nombre}</option>)}
      </select></label>
      <button className="rounded border p-2">Filtrar perfiles sociales</button>
    </form>}
    {plataforma && perfil && <InformeSocial nombre={nombrePlataforma[plataforma] + " · @" + (visibles.find((dato) => dato.id === perfil)?.username ?? "")}
      etiquetaReacciones={metricas[0].etiqueta} muestra={muestra} />}
    {plataforma && !externo && <section className="space-y-3 rounded-xl border border-white/10 bg-zinc-900 p-4">
      <h3 className="text-lg font-semibold">Mejores publicaciones</h3>
      {ranking.length === 0 ? <p className="text-sm text-zinc-400">
        {perfil ? "No hay publicaciones con datos de " + metricas[0].etiqueta.toLowerCase() + " en esta selección."
          : "Vincula un perfil y trae publicaciones para ver el ranking."}
      </p> : <div className="overflow-x-auto">
        <table className="w-full text-left text-sm [&_td]:p-2 [&_th]:p-2">
          <thead><tr><th scope="col">Publicación</th><th scope="col">Formato</th><th scope="col">{metricas[0].etiqueta}</th></tr></thead>
          <tbody>{ranking.map(({ publicacion, captura }) => <tr key={publicacion.id} className="border-t">
            <td className="min-w-52 max-w-md"><a className="text-violet-200 hover:underline" href={publicacion.url}
              target="_blank" rel="noreferrer">{publicacion.texto?.trim().slice(0, 160) || "Ver publicación"}</a></td>
            <td className="whitespace-nowrap">{formatoSocial[claveFormatoSocial(publicacion.tipo)].nombre}</td>
            <td>{captura?.reacciones == null ? "Sin datos" : numero.format(captura.reacciones)}</td>
          </tr>)}</tbody>
        </table>
      </div>}
    </section>}
    {plataforma && perfil && filas.length === 0 && <p className="text-sm text-zinc-400">El perfil seleccionado tiene cero publicaciones para estos filtros.</p>}
    {filas.length > 0 && <div className="overflow-auto">
      {muestra.length > filas.length && <p className="text-sm text-zinc-400">La tabla muestra las {filas.length} publicaciones más recientes de {muestra.length} en la selección.</p>}
      <table className="w-full text-left text-sm"><thead><tr>
        {["Publicación", "Perfil", "Fecha", "Formato", ...metricasVisibles.map(({ etiqueta }) => etiqueta), ...(mostrarEngagement ? ["Engagement"] : [])]
          .map((campo) => <th key={campo} className="p-2 font-medium">{campo}</th>)}
      </tr></thead><tbody>
        {filas.map(({ plataforma, username, publicacion, captura }) => {
          const porcentaje = calcularEngagement(captura?.reacciones?.toString() ?? null, captura?.seguidores?.toString() ?? null);
          return <tr className="border-t" key={publicacion.id}>
            <td className="p-2"><a className="text-violet-200" href={publicacion.url} target="_blank" rel="noreferrer">
              {publicacion.texto?.slice(0,100) || "Ver publicación"}</a>
              {publicacion.medios[0] && <a className="mt-1 block text-xs text-zinc-300 underline"
                href={publicacion.medios[0]} target="_blank" rel="noreferrer">Ver medio de origen</a>}
            </td>
            <td className="p-2">{plataforma === "instagram" ? "Instagram" : nombrePlataforma[plataforma]} · @{username}</td>
            <td className="p-2">{fecha.format(publicacion.publicadaEn)}</td>
            <td className="p-2">{formatoSocial[claveFormatoSocial(publicacion.tipo)].nombre}</td>
            {metricasVisibles.map(({ campo }) => {
              const valor = captura?.[campo];
              return <td className="p-2" key={campo}>{valor == null ? "—" : numero.format(valor)}</td>;
            })}
            {mostrarEngagement && <td className="p-2">{porcentaje == null ? "—" : numero.format(porcentaje)+" %"}</td>}
          </tr>;
        })}
      </tbody></table>
    </div>}
  </section>;
}
