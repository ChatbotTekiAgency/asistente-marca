import { leerPerfilesSociales } from "@/lib/ingesta-social-servidor";
import { SelectorRedSocial } from "../selector-red-social";
import { ComparacionSocial } from "./comparacion-social";
import { nombrePlataforma, plataformaPublica } from "@/lib/ingesta-social";
import { PanelSocial } from "../panel-social";
import { InformeSocial } from "../informe-social";
import { MejoresPublicaciones } from "../mejores-publicaciones";
import { formatos } from "../analitica/presentacion";
import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { getCuentaActiva } from "@/lib/accounts/active-account";
import { crearRepositorioCompetencia } from "@/lib/inspiracion/repositorio";
import { guardarCompetidor } from "./acciones";
import { PanelInspiracion } from "./panel";
import { PanelIngesta } from "./panel-ingesta";
import { Comparacion } from "./comparacion";
import { crearIngestasCompetidor } from "@/lib/inspiracion/ingestas";
import { configuracionApifyCompetidores } from "@/lib/inspiracion/apify";
import { importarArchivoCompetidor, operarApifyCompetidor } from "./acciones-ingesta";

type Busqueda = Promise<Record<string, string | string[] | undefined>>;

async function Contenido({ searchParams }: { searchParams: Busqueda }) {
  await connection();
  const cuenta = await getCuentaActiva().catch(() => undefined);
  if (cuenta === undefined) {
    return <p role="alert" className="text-sm text-red-300">No se pudo consultar la cuenta activa. Recarga para reintentar.</p>;
  }
  if (!cuenta) return <p className="text-sm text-zinc-400">Selecciona una cuenta para gestionar sus cuentas de Inspiración.</p>;
  const registros = await crearRepositorioCompetencia(db, cuenta.id).listar().catch(() => null);
  if (!registros) return <p role="alert" className="text-sm text-red-300">No se pudieron cargar las cuentas de Inspiración. Recarga para reintentar.</p>;
  const parametros = await searchParams;
  if (parametros.vista === "comparar") {
    const competidores = registros.filter(({ tipo }) => tipo === "competidor");
    const red = plataformaPublica.safeParse(parametros.red).data;
    const fechas = Object.fromEntries(["desde", "hasta"].flatMap((campo) => {
      const valor = z.iso.date().safeParse(parametros[campo]);
      return valor.success ? [[campo, valor.data]] : [];
    }));
    return <>
      <SelectorRedSocial red={red ?? "instagram"} ruta="/dashboard/inspiracion" parametros={{ vista: "comparar", ...fechas }} />
      {red ? <ComparacionSocial cuentaId={cuenta.id} red={red} registros={competidores} parametros={parametros} />
        : <Comparacion cuentaId={cuenta.id} registros={competidores} parametros={parametros} />}
    </>;
  }
  const { competidor, pagina: entradaPagina } = parametros;
  const id = z.uuid().safeParse(competidor);
  const pagina = typeof entradaPagina === "string" && /^[1-9]\d{0,4}$/.test(entradaPagina) ? Number(entradaPagina) : 1;
  const seleccionado = id.success ? registros.find((rival) => rival.id === id.data) : undefined;
  if (seleccionado) {
    const ingestas = crearIngestasCompetidor(db, cuenta.id, seleccionado.id);
    const [resumen, muestra, ranking] = plataformaPublica.safeParse(parametros.red).success ? [null, [], []] : await Promise.all([
      ingestas.consultar(pagina).catch(() => null), ingestas.muestraAnalitica(), ingestas.mejoresPublicaciones(),
    ]);
    return <>
      <Link href="/dashboard/inspiracion" className="text-sm text-violet-200 hover:underline">Volver a Inspiración</Link>
      <PanelSocial marcaExterna={seleccionado} busqueda={searchParams} instagram={resumen ? <>
        <InformeSocial nombre={"Instagram · @" + seleccionado.username} etiquetaReacciones="Me gusta" muestra={muestra} />
        <MejoresPublicaciones metrica="Me gusta"
          publicaciones={ranking.map(({ tipo, ...publicacion }) => ({ ...publicacion, formato: formatos[tipo].nombre }))} />
        <PanelIngesta key={seleccionado.id} competidor={seleccionado} resumen={resumen} pagina={pagina}
        configurar={configuracionApifyCompetidores()}
        importarAction={importarArchivoCompetidor.bind(null, cuenta.id, seleccionado.id)}
        apifyAction={operarApifyCompetidor.bind(null, cuenta.id, seleccionado.id)} /></>
        : <p role="alert" className="text-sm text-red-300">No se pudo cargar la ingesta. Recarga para reintentar.</p>} />
    </>;
  }
  const perfiles = await leerPerfilesSociales(cuenta.id, true);
  const redesPorMarca: Record<string, string[]> = {};
  for (const perfil of perfiles) {
    if (perfil.competidorId && perfil.plataforma !== "instagram") {
      (redesPorMarca[perfil.competidorId] ??= []).push(nombrePlataforma[perfil.plataforma] + " · @" + perfil.username);
    }
  }
  return <>
    {competidor !== undefined && <p role="alert" className="text-sm text-red-300">La cuenta de Inspiración no está disponible para la cuenta activa.</p>}
    <Link href="/dashboard/inspiracion?vista=comparar" className="inline-block rounded-md bg-violet-200 px-4 py-2 text-sm font-medium text-zinc-950">Comparar competidores</Link>
    <PanelInspiracion key={cuenta.id} registros={registros} redesPorMarca={redesPorMarca}
      guardarAction={guardarCompetidor.bind(null, cuenta.id)} />
  </>;
}

export const maxDuration = 180;

export default function InspiracionPage({ searchParams }: { searchParams: Busqueda }) {
  return (
    <section className="space-y-4" aria-labelledby="competencia-titulo">
      <h1 id="competencia-titulo" className="text-3xl font-bold tracking-tight">Inspiración</h1>
      <Suspense fallback={<p className="text-sm text-zinc-400">Cargando cuentas…</p>}><Contenido searchParams={searchParams} /></Suspense>
    </section>
  );
}
