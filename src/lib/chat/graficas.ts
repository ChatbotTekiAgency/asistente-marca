export type GraficaChat = {
  titulo: string;
  contexto: string;
  series: { nombre: string; puntos: { etiqueta: string; valor: number | null }[] }[];
};

function objeto(valor: unknown): Record<string, unknown> {
  return valor && typeof valor === "object" && !Array.isArray(valor) ? valor as Record<string, unknown> : {};
}

function numero(valor: unknown) {
  if (typeof valor === "string" && /^\d+(?:\.\d+)?$/.test(valor)) valor = Number(valor);
  return typeof valor === "number" && Number.isFinite(valor) && valor >= 0 && valor <= Number.MAX_SAFE_INTEGER
    ? valor : null;
}

const metricas = [
  ["publicaciones", "Publicaciones"],
  ["publicacionesPorMes", "Publicaciones por mes"],
  ["likes", "Me gusta"],
  ["reproducciones", "Reproducciones"],
  ["interaccionesRegistradas", "Me gusta"],
  ["mediana", "Mediana de interacciones"],
  ["promedio", "Promedio de interacciones"],
  ["medianaReproducciones", "Mediana de reproducciones"],
  ["publicacionesConDatos", "Publicaciones con Me gusta"],
  ["conInteracciones", "Publicaciones con datos de interacciones"],
] as const;

const titulos: Record<string, string> = {
  obtenerMejoresPublicaciones: "Publicaciones con más interacciones",
  obtenerPublicacionesRecientes: "Publicaciones recientes",
  posts_destacados_inspiracion: "Publicaciones destacadas",
  consultarDistribucionTemas: "Distribución por tema",
  consultarDistribucionIntenciones: "Distribución por intención",
  consultarDistribucionTonos: "Distribución por tono",
  identificarGanchosFrecuentes: "Distribución por gancho",
};
const dimensiones: Record<string, string> = { tema: "tema", tono: "tono", intencion: "intención", gancho: "gancho" };

export function graficaDeConsulta(herramienta: string, salida: unknown, cuentaPropia?: string): GraficaChat | null {
  const datos = objeto(salida);
  if (datos.estado !== "ok") return null;
  const grupos = [
    ["cuentas", "Comparación por cuenta"],
    ["formatos", "Rendimiento por formato"],
    ["categorias", "Publicaciones por categoría"],
    ["publicaciones", "Publicaciones consultadas"],
  ] as const;
  const grupo = grupos.find(([clave]) => Array.isArray(datos[clave]));
  const resumen = objeto(datos.resumen);
  if (!grupo && !Object.keys(resumen).length) return null;
  const filas = grupo ? (datos[grupo[0]] as unknown[]).map(objeto) : [resumen];
  const usuario = typeof datos.usuario === "string" ? datos.usuario : cuentaPropia;
  const etiquetas = filas.map((fila, indice) => {
    if (typeof fila.usuario === "string") return `@${fila.usuario}`;
    if (typeof fila.categoria === "string") return fila.categoria;
    const tipo = fila.tipo ?? fila.formato;
    const codigo = fila.shortcode ?? (typeof fila.url === "string" ? fila.url.match(/\/(?:p|reel|tv)\/([\w-]+)/)?.[1] : undefined);
    if (typeof codigo === "string") return typeof tipo === "string" ? `${tipo} · ${codigo}` : codigo;
    if (typeof tipo === "string") return tipo;
    return grupo ? `Publicación ${indice + 1}` : usuario ? `@${usuario}` : "Cuenta propia";
  });
  const valores: Record<string, unknown>[] = filas.map((fila) => ({
    ...fila, ...objeto(fila.interacciones), ...objeto(fila.videos),
    likes: fila.likes ?? fila.meGusta,
    reproducciones: fila.reproducciones ?? objeto(fila.videos).reproducciones,
    interaccionesRegistradas: fila.interaccionesRegistradas ?? fila.interacciones,
    mediana: fila.mediana ?? fila.medianaInteracciones ?? objeto(fila.interacciones).mediana,
    promedio: fila.promedio ?? objeto(fila.interacciones).promedio,
    publicacionesPorMes: fila.publicacionesPorMes ?? fila.porMes ?? fila.frecuenciaMensual,
  }));
  const series = metricas.flatMap(([clave, nombre]) => {
    const puntos = valores.map((fila, indice) => ({ etiqueta: etiquetas[indice], valor: numero(fila[clave]) }));
    return puntos.some(({ valor }) => valor !== null) ? [{ nombre, puntos }] : [];
  });
  if (!series.length) return null;
  const principal = herramienta === "obtenerMejoresPublicaciones" || datos.metrica === "interacciones" ? "Me gusta"
    : datos.metrica === "reproducciones" ? "Reproducciones"
      : datos.metrica === "me_gusta" ? "Me gusta" : null;
  const indicePrincipal = series.findIndex(({ nombre }) => nombre === principal);
  if (indicePrincipal > 0) series.unshift(...series.splice(indicePrincipal, 1));
  const fechas = [datos.ultimaCaptura, ...filas.flatMap(({ ultimaCaptura, capturadaEn }) => [ultimaCaptura, capturadaEn])]
    .map((fecha) => fecha instanceof Date && Number.isFinite(fecha.getTime()) ? fecha.toISOString() : fecha)
    .filter((fecha): fecha is string => typeof fecha === "string" && /^\d{4}-\d{2}-\d{2}/.test(fecha))
    .map((fecha) => fecha.slice(0, 10)).sort();
  const { desde, hasta } = objeto(datos.intervalo);
  const contexto = [
    "Fuente · Base de datos",
    typeof desde === "string" ? `Desde ${desde}` : "",
    typeof hasta === "string" ? `Hasta ${hasta}` : "",
    fechas.length ? `Última captura ${fechas.at(-1)}` : "",
  ].filter(Boolean).join(" · ");
  const dimension = typeof datos.dimension === "string" ? dimensiones[datos.dimension] : undefined;
  const titulo = dimension ? `Rendimiento por ${dimension}` : titulos[herramienta] ?? grupo?.[1] ?? "Resumen de Instagram";
  return { titulo: usuario && grupo?.[0] !== "cuentas" ? `${titulo} de @${usuario}` : titulo, contexto, series };
}
