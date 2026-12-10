import type { ReactNode } from "react";
import Link from "next/link";
import { z } from "zod";
import { getCuentaActiva } from "@/lib/accounts/active-account";
import { configuracionSocial, leerPerfilesSociales, leerPublicacionesSociales } from "@/lib/ingesta-social-servidor";
import { nombrePlataforma, plataformaPublica } from "@/lib/ingesta-social";
import { calcularEngagement } from "@/lib/instagram/engagement";
import { gestionarPerfilSocial } from "./acciones-sociales";
import { FormularioSocial } from "./formulario-social";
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
  const filas = plataforma && perfil
    ? await leerPublicacionesSociales(cuenta.id, { plataforma, perfil, externo, desde, hasta, tipo, competidorId: marcaExterna?.id })
    : [];
  const pendientes = perfiles.flatMap((dato) => dato.plataforma === red && dato.plataforma !== "instagram" && !dato.competidorId
    ? [{ id: dato.id, etiqueta: nombrePlataforma[dato.plataforma] + " · @" + dato.username }] : []);
  const enlace = (query: Record<string, string> = {}) => {
    const filtros = new URLSearchParams(query);
    if (marcaExterna) filtros.set("competidor", marcaExterna.id);
    return filtros.size ? ruta + "?" + filtros.toString() : ruta;
  };
  const usuarioInstagram = marcaExterna?.username ?? cuenta.username;
  const metricas = [
    { campo: "reacciones", etiqueta: red === "facebook" || red === "linkedin" ? "Reacciones" : "Me gusta" },
    { campo: "compartidos", etiqueta: "Compartidos" },
    { campo: "reproducciones", etiqueta: "Reproducciones", red: "tiktok" },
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
        <option value="">Todos</option>{tipos.map((valor) => <option key={valor}>{valor}</option>)}
      </select></label>
      <button className="rounded border p-2">Filtrar perfiles sociales</button>
    </form>}
    {externo && plataforma && filas.length > 0 && (
      <div className="rounded-md border p-3">
        <h3 className="font-medium">Comparación de reacciones · {nombrePlataforma[plataforma]}</h3>
        <p className="text-sm text-zinc-400">Mediana por perfil en la selección visible. Los registros sin reacciones informadas cuentan solo para la cobertura.</p>
        <ul className="mt-2 space-y-1 text-sm">
          {[...new Set(filas.map(({ username }) => username))].map((username) => {
            const grupo = filas.filter((fila) => fila.username === username);
            const valores = grupo.flatMap(({ captura }) => captura?.reacciones == null ? [] : [captura.reacciones])
              .sort((a, b) => a - b);
            const medio = Math.floor(valores.length / 2);
            const mediana = valores.length === 0 ? null
              : valores.length % 2 === 1 ? valores[medio] : (valores[medio - 1] + valores[medio]) / 2;
            return <li key={username}>@{username} · {mediana === null ? "Sin datos" : numero.format(mediana)}
              {" · "}{valores.length}/{grupo.length} publicaciones con datos</li>;
          })}
        </ul>
      </div>
    )}
    {plataforma && perfil && filas.length === 0 && <p className="text-sm text-zinc-400">El perfil seleccionado tiene cero publicaciones para estos filtros.</p>}
    {filas.length > 0 && <div className="overflow-auto">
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
            <td className="p-2">{publicacion.tipo}</td>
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
