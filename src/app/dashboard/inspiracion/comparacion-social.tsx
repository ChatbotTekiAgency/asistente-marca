import Link from "next/link";
import { leerPerfilesSociales, leerPublicacionesSociales } from "@/lib/ingesta-social-servidor";
import { claveFormatoSocial, formatoSocial, medianaSocial, metricasPublicacionSocial, resumirPerfilSocial } from "@/lib/analitica-social";
import { nombrePlataforma, type PlataformaPublica } from "@/lib/ingesta-social";
import { filtrosAnalitica } from "@/lib/instagram/filtros-analitica";
import { fechaPublicacion, numero } from "../analitica/presentacion";
import { GraficosComparacion } from "./graficos-comparacion";
import { GraficoRendimiento } from "./grafico-rendimiento";

const ruta = "/dashboard/inspiracion";
type Rival = { id: string; nombre: string | null; username: string; tipo: "competidor" | "referente" };

export async function ComparacionSocial({ cuentaId, red, registros, parametros }: {
  cuentaId: string; red: PlataformaPublica; registros: Rival[];
  parametros: Record<string, string | string[] | undefined>;
}) {
  const filtros = filtrosAnalitica.safeParse({ desde: parametros.desde, hasta: parametros.hasta });
  const [propios, externos] = await Promise.all([
    leerPerfilesSociales(cuentaId, false),
    leerPerfilesSociales(cuentaId, true),
  ]);
  const rivales = new Map(registros.map((rival) => [rival.id, rival]));
  const perfilesRed = [...propios, ...externos.filter(({ competidorId }) => competidorId && rivales.has(competidorId))]
    .filter(({ plataforma }) => plataforma === red);
  const publicaciones = filtros.success && perfilesRed.length
    ? await leerPublicacionesSociales(cuentaId, {
      desde: filtros.data.desde, hasta: filtros.data.hasta, plataforma: red, limite: null,
      perfiles: perfilesRed.map(({ id }) => id),
    })
    : [];
  const porPerfil = Map.groupBy(publicaciones, ({ publicacion }) => publicacion.perfilId);
  const redNombre = nombrePlataforma[red];
  const reacciones = red === "facebook" || red === "linkedin" ? "Reacciones" : "Me gusta";
  const metricas = metricasPublicacionSocial(reacciones).filter(({ campo }) =>
    campo !== "guardados" || red === "tiktok" || publicaciones.some(({ captura }) => captura?.guardados != null));
  const perfiles = perfilesRed.map((perfil) => {
    const rival = perfil.competidorId ? rivales.get(perfil.competidorId) : undefined;
    const marca = rival?.nombre || rival?.username;
    const filas = porPerfil.get(perfil.id) ?? [];
    const nombre = (marca && marca !== perfil.username ? marca + " · " : "") + "@" + perfil.username;
    const rol = rival ? "competidor" : "propio";
    const enlace = rival ? ruta + "?" + new URLSearchParams({ red, competidor: rival.id, perfilSocial: perfil.id })
      : rol === "propio" ? "/dashboard/analitica?" + new URLSearchParams({ red, perfilSocial: perfil.id }) : null;
    const informe = resumirPerfilSocial(filas.map(({ publicacion, captura }) => ({
      publicadaEn: publicacion.publicadaEn, tipo: publicacion.tipo, reacciones: captura?.reacciones ?? null,
      compartidos: captura?.compartidos ?? null, reproducciones: captura?.reproducciones ?? null, seguidores: captura?.seguidores ?? null,
      comentarios: captura?.comentarios ?? null, guardados: captura?.guardados ?? null,
    })));
    return { id: perfil.id, nombre, rol, filas, informe, enlace };
  });
  const formatos = perfiles.flatMap(({ id, filas }) =>
    [...Map.groupBy(filas, ({ publicacion }) => claveFormatoSocial(publicacion.tipo))].map(([tipo, grupo]) => {
      const valores = grupo.flatMap(({ captura }) => captura?.reacciones ?? []);
      return { cuentaId: id, tipo, publicaciones: grupo.length, cobertura: valores.length, mediana: medianaSocial(valores),
        promedio: valores.length ? valores.reduce((total, valor) => total + valor, 0) / valores.length : null };
    }));
  const actividad = perfiles.flatMap(({ id, informe }) => (informe?.meses ?? []).map(({ mes, publicaciones }) => ({
    cuentaId: id, mes, publicaciones,
  }))).sort((a, b) => a.mes.localeCompare(b.mes));
  const etiquetasFormato = Object.fromEntries(formatos.map(({ tipo }) => [tipo, formatoSocial[tipo]]));
  const destacados = perfiles.flatMap(({ nombre, filas }) => filas.flatMap(({ publicacion, captura }) =>
    captura?.reacciones == null ? [] : [{ nombre, publicacion, reacciones: captura.reacciones }]))
    .sort((a, b) => b.reacciones - a.reacciones || b.publicacion.publicadaEn.getTime() - a.publicacion.publicadaEn.getTime()).slice(0, 10);
  const cabecera = (etiquetas: string[]) => <thead><tr>{etiquetas.map((etiqueta) =>
    <th key={etiqueta} scope="col" className="p-2">{etiqueta}</th>)}</tr></thead>;
  return <section className="space-y-5">
    <Link href={ruta} className="text-sm text-violet-200 hover:underline">Volver a Inspiración</Link>
    <h2 className="text-2xl font-semibold">Comparar competidores en {redNombre}</h2>
    <form action={ruta} className="flex flex-wrap items-end gap-3 rounded-lg border p-4 text-sm">
      <input type="hidden" name="vista" value="comparar" />
      <input type="hidden" name="red" value={red} />
      <label className="grid gap-1">Desde<input type="date" name="desde" className="rounded border p-2"
        defaultValue={typeof parametros.desde === "string" ? parametros.desde : ""} /></label>
      <label className="grid gap-1">Hasta<input type="date" name="hasta" className="rounded border p-2"
        defaultValue={typeof parametros.hasta === "string" ? parametros.hasta : ""} /></label>
      <button className="rounded border p-2">Aplicar filtros</button>
    </form>
    {!filtros.success && <p role="alert" className="text-sm text-red-300">Introduce un intervalo de fechas válido.</p>}
    {filtros.success && <GraficoRendimiento metrica={reacciones} cuentas={perfiles.map(({ id, nombre, filas, informe }) => {
      const reacciones = informe?.totales.find(({ campo }) => campo === "reacciones");
      return { id, nombre, publicaciones: filas.length, mediana: reacciones?.mediana ?? null, conInteracciones: reacciones?.cobertura ?? 0 };
    })} />}
    {filtros.success && perfiles.length > 0 && <section className="space-y-3 rounded-lg border p-4">
      <h3 className="font-semibold">Métricas por perfil</h3>
      <p className="text-sm text-zinc-400">Mediana por publicación y cobertura en la última captura de cada publicación. Seguidores corresponde al último dato observado.</p>
      <div className="overflow-auto"><table className="w-full text-left text-sm">
        {cabecera(["Perfil", "Clasificación", "Publicaciones", ...metricas.map(({ etiqueta }) => etiqueta), "Seguidores", "Engagement"])}
        <tbody>{perfiles.map(({ id, nombre, rol, filas, informe, enlace }) => {
          const seguidores = filas.reduce<{ valor: number; fecha: Date } | null>((ultimo, { captura }) => {
            if (captura?.seguidores == null || (ultimo && ultimo.fecha >= captura.capturadaEn)) return ultimo;
            return { valor: captura.seguidores, fecha: captura.capturadaEn };
          }, null);
          const conCobertura = (valor: number | null, cobertura: number, unidad = "") =>
            valor === null ? "Sin datos" : numero(valor) + unidad + " (" + cobertura + "/" + filas.length + ")";
          return <tr key={id} className="border-t">
            <td className="p-2">{enlace ? <Link className="text-violet-200 underline" href={enlace}>{nombre}</Link> : nombre}</td>
            <td className="p-2">{rol === "propio" ? "Cuenta propia" : "Competidor"}</td>
            <td className="p-2">{numero(filas.length)}</td>
            {metricas.map(({ campo }) => {
              const valores = filas.flatMap(({ captura }) => captura?.[campo] ?? []);
              return <td key={campo} className="p-2">{conCobertura(medianaSocial(valores), valores.length)}</td>;
            })}
            <td className="p-2">{numero(seguidores?.valor ?? null)}</td>
            <td className="p-2">{conCobertura(informe?.engagement ?? null, informe?.coberturaEngagement ?? 0, " %")}</td>
          </tr>;
        })}</tbody>
      </table></div>
    </section>}
    <GraficosComparacion cuentas={perfiles.map(({ id, nombre }) => ({ id, nombre }))} actividad={actividad}
      formatos={formatos} etiquetasFormato={etiquetasFormato} />
    {formatos.length > 0 && <section className="space-y-3">
      <h3 className="font-semibold">Rendimiento por formato</h3>
      <div className="overflow-auto"><table className="w-full text-left text-sm">
        {cabecera(["Perfil", "Formato", "Publicaciones", "Cobertura", "Mediana de " + reacciones.toLowerCase(), "Promedio"])}
        <tbody>{formatos.map((fila) => <tr key={fila.cuentaId + fila.tipo} className="border-t">
          <td className="p-2">{perfiles.find(({ id }) => id === fila.cuentaId)?.nombre}</td><td className="p-2">{formatoSocial[fila.tipo].nombre}</td>
          <td className="p-2">{numero(fila.publicaciones)}</td><td className="p-2">{fila.cobertura}/{fila.publicaciones}</td>
          <td className="p-2">{numero(fila.mediana)}</td><td className="p-2">{numero(fila.promedio)}</td>
        </tr>)}</tbody>
      </table></div>
    </section>}
    {destacados.length > 0 && <section className="space-y-3">
      <h3 className="font-semibold">Publicaciones destacadas por {reacciones.toLowerCase()}</h3>
      <div className="overflow-auto"><table className="w-full text-left text-sm">
        {cabecera(["Publicación", "Perfil", "Formato", "Fecha", reacciones])}
        <tbody>{destacados.map(({ nombre, publicacion, reacciones }) => <tr key={publicacion.id} className="border-t">
          <td className="p-2"><a className="text-violet-200 underline" href={publicacion.url} target="_blank" rel="noreferrer">
            {publicacion.texto?.trim().slice(0, 100) || "Ver en " + redNombre}</a></td>
          <td className="p-2">{nombre}</td><td className="p-2">{formatoSocial[claveFormatoSocial(publicacion.tipo)].nombre}</td>
          <td className="p-2">{fechaPublicacion(publicacion.publicadaEn)}</td><td className="p-2">{numero(reacciones)}</td>
        </tr>)}</tbody>
      </table></div>
    </section>}
  </section>;
}
