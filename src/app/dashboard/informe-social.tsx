import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { metricasPublicacionSocial, resumirPerfilSocial, type MuestraSocial } from "@/lib/analitica-social";
import { Distribucion, PublicacionesPorMes } from "./analitica/graficos";
import { fechaPublicacion, numero } from "./analitica/presentacion";

export function InformeSocial({ nombre, etiquetaReacciones, muestra }: {
  nombre: string; etiquetaReacciones: string; muestra: MuestraSocial[];
}) {
  const informe = resumirPerfilSocial(muestra);
  if (!informe) return null;
  const etiquetas = new Map(metricasPublicacionSocial(etiquetaReacciones).map(({ campo, etiqueta }) => [campo, etiqueta]));
  const etiquetaMediana = "Mediana de " + etiquetaReacciones.toLowerCase();
  const indicadores = [
    { titulo: "Publicaciones", valor: numero(informe.publicaciones), nota: "En esta selección" },
    ...informe.totales.flatMap(({ campo, cobertura, total, mediana }) => {
      if (!cobertura) return [];
      const nota = "Datos en " + numero(cobertura) + " de " + numero(informe.publicaciones) + " publicaciones";
      return [
        { titulo: etiquetas.get(campo), valor: numero(total), nota },
        ...(mediana === null ? [] : [{ titulo: etiquetaMediana, valor: numero(mediana), nota }]),
      ];
    }),
    ...(informe.ultimaCaptura ? [{ titulo: "Seguidores", valor: numero(informe.ultimaCaptura.seguidores),
      nota: "Último dato observado · " + fechaPublicacion(informe.ultimaCaptura.capturadaEn ?? null) }] : []),
    ...(informe.engagement === null ? [] : [{
      titulo: "Mediana de engagement", valor: numero(informe.engagement) + " %",
      nota: "Datos en " + numero(informe.coberturaEngagement) + " de " + numero(informe.publicaciones) + " publicaciones",
    }]),
  ];
  return <section aria-label="Analítica del perfil" className="space-y-4">
    <h3 className="text-lg font-semibold">Analítica de {nombre}</h3>
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {indicadores.map(({ titulo, valor, nota }) => (
        <Card key={titulo} className="gap-2 border border-white/10 bg-zinc-900 text-zinc-100 ring-0">
          <CardHeader><h4 className="text-sm font-medium text-zinc-300">{titulo}</h4></CardHeader>
          <CardContent><p className="text-2xl font-semibold tabular-nums">{valor}</p>
            <p className="text-xs text-zinc-400">{nota}</p></CardContent>
        </Card>
      ))}
    </div>
    <dl className="flex flex-wrap gap-x-7 gap-y-2 text-sm">
      <div><dt className="text-zinc-400">Primera publicación</dt><dd>{fechaPublicacion(informe.primera)}</dd></div>
      <div><dt className="text-zinc-400">Última publicación</dt><dd>{fechaPublicacion(informe.ultima)}</dd></div>
    </dl>
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
      <Card className="min-w-0 border border-white/10 bg-zinc-900 text-zinc-100 ring-0">
        <CardHeader><h4 className="font-semibold">Distribución por formato</h4></CardHeader>
        <CardContent><Distribucion series={informe.series.map((fila) => ({ ...fila, fill: fila.color }))} /></CardContent>
      </Card>
      <Card className="min-w-0 border border-white/10 bg-zinc-900 text-zinc-100 ring-0">
        <CardHeader><h4 className="font-semibold">Publicaciones por mes</h4>
          <p className="text-sm text-zinc-400">Cada mes agrupa publicaciones por su fecha. La mediana usa la última captura de cada publicación.</p>
        </CardHeader>
        <CardContent><PublicacionesPorMes datos={informe.meses} series={informe.series} nombreMediana={etiquetaMediana} /></CardContent>
      </Card>
    </div>
  </section>;
}
