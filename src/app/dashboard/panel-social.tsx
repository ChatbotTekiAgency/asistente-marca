import Link from "next/link";
import { z } from "zod";
import { getCuentaActiva } from "@/lib/accounts/active-account";
import { configuracionSocial, leerPerfilesSociales, leerPublicacionesSociales } from "@/lib/ingesta-social-servidor";
import { nombrePlataforma, plataformaPublica } from "@/lib/ingesta-social";
import { calcularEngagement } from "@/lib/instagram/engagement";
import { gestionarPerfilSocial } from "./acciones-sociales";
import { FormularioSocial } from "./formulario-social";

const fecha = new Intl.DateTimeFormat("es-CO", { dateStyle: "short", timeZone: "America/Bogota" });
const numero = new Intl.NumberFormat("es-CO", { maximumFractionDigits: 2 });

export async function PanelSocial({ marcaExterna, busqueda }: {
  marcaExterna?: { id: string; nombre: string | null; username: string; tipo: "competidor" | "referente" }; busqueda?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const cuenta = await getCuentaActiva();
  if (!cuenta) return null;
  const externo = !!marcaExterna;
  const params = await busqueda;
  const plataforma = plataformaPublica.safeParse(params?.red).data;
  const perfil = z.uuid().safeParse(params?.perfilSocial).data;
  const desde = z.iso.date().safeParse(params?.socialDesde).data;
  const hasta = z.iso.date().safeParse(params?.socialHasta).data;
  const tipos = ["video", "carrusel", "imagen", "texto", "otro"] as const;
  const tipo = z.enum(tipos).safeParse(params?.socialTipo).data;
  const [perfiles, filas] = await Promise.all([leerPerfilesSociales(cuenta.id, externo),
    leerPublicacionesSociales(cuenta.id, { plataforma, perfil, externo, desde, hasta, tipo, competidorId: marcaExterna?.id })]);
  const accion = gestionarPerfilSocial.bind(null, cuenta.id, marcaExterna?.id ?? null);
  const ruta = externo ? "/dashboard/inspiracion" : "/dashboard/analitica";
  const visibles = perfiles.filter((dato) => dato.plataforma !== "instagram" && (!marcaExterna || dato.competidorId === marcaExterna.id));
  const pendientes = perfiles.flatMap((dato) => dato.plataforma !== "instagram" && !dato.competidorId
    ? [{ id: dato.id, etiqueta: nombrePlataforma[dato.plataforma] + " · @" + dato.username }] : []);
  const enlace = (query: Record<string, string> = {}) => {
    const filtros = new URLSearchParams(query);
    if (marcaExterna) filtros.set("competidor", marcaExterna.id);
    return filtros.size ? ruta + "?" + filtros.toString() : ruta;
  };
  return <section className="space-y-4 rounded-xl border p-4" aria-label="Perfiles de otras redes">
    <h2 className="text-lg font-semibold">{marcaExterna ? "Redes de " + (marcaExterna.nombre || "@" + marcaExterna.username) : "Perfiles sociales de la marca"}</h2>
    <FormularioSocial accion={accion} />
    {marcaExterna && pendientes.length > 0 && <FormularioSocial accion={accion} pendientes={pendientes} />}
    {visibles.length > 0 && <nav className="flex flex-wrap gap-3 text-sm text-violet-200" aria-label="Filtro de perfiles sociales">
      <Link href={enlace()}>Todas las redes</Link>
      {Object.entries(nombrePlataforma).map(([key, nombre]) => <Link key={key} href={enlace({ red: key })}>{nombre}</Link>)}
    </nav>}
    {visibles.map((dato) => {
      if (dato.plataforma === "instagram" || (plataforma && plataforma !== dato.plataforma)) return null;
      const config = configuracionSocial(dato.plataforma);
      return <div key={dato.id} className="space-y-2 rounded-lg border p-3">
        <h3 className="font-medium"><Link className="text-violet-200" href={enlace({ perfilSocial: dato.id, red: dato.plataforma })}>
          {nombrePlataforma[dato.plataforma]} · @{dato.username}</Link></h3>
        {config ? <FormularioSocial accion={accion} perfil={{ id: dato.id, maxUsd: config.maxUsd }} />
          : <p className="text-sm text-zinc-400">La captura manual de Apify no está disponible en este entorno.</p>}
      </div>;
    })}
    {visibles.length > 0 && <form action={ruta} className="flex flex-wrap items-end gap-3 text-sm">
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
    {filas.length > 0 && <div className="overflow-auto">
      <table className="w-full text-left text-sm"><thead><tr>
        {["Publicación", "Perfil", "Fecha", "Formato", "Me gusta o reacciones", "Compartidos", "Reproducciones", "Engagement", "Alcance"]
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
            {[captura?.reacciones, captura?.compartidos, captura?.reproducciones].map((valor, i) =>
              <td className="p-2" key={i}>{valor == null ? "—" : numero.format(valor)}</td>)}
            <td className="p-2">{porcentaje == null ? "—" : numero.format(porcentaje)+" %"}</td>
            <td className="p-2">No disponible</td>
          </tr>;
        })}
      </tbody></table>
    </div>}
  </section>;
}
