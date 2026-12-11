import { calcularEngagement } from "./instagram/engagement.ts";

export type MuestraSocial = {
  publicadaEn: Date;
  tipo: string;
  reacciones: number | null;
  compartidos: number | null;
  reproducciones: number | null;
  seguidores: number | null;
  comentarios?: number | null;
  guardados?: number | null;
  capturadaEn?: Date | null;
};

export function metricasPublicacionSocial(reacciones: string) {
  return [
    { campo: "reacciones", etiqueta: reacciones },
    { campo: "comentarios", etiqueta: "Comentarios" },
    { campo: "compartidos", etiqueta: "Compartidos" },
    { campo: "reproducciones", etiqueta: "Reproducciones" },
    { campo: "guardados", etiqueta: "Guardados" },
  ] as const;
}

export const formatoSocial = {
  carrusel: { nombre: "Carrusel", color: "#a78bfa" },
  video: { nombre: "Video", color: "#2dd4bf" },
  imagen: { nombre: "Post", color: "#fbbf24" },
  texto: { nombre: "Texto", color: "#60a5fa" },
  otro: { nombre: "Sin clasificar", color: "#a1a1aa" },
};

export function claveFormatoSocial(tipo: string) {
  return Object.hasOwn(formatoSocial, tipo) ? tipo as keyof typeof formatoSocial : "otro";
}

const fechaBogota = new Intl.DateTimeFormat("sv-SE", {
  year: "numeric", month: "2-digit", timeZone: "America/Bogota",
});

export function medianaSocial(valores: number[]) {
  if (!valores.length) return null;
  const ordenados = [...valores].sort((a, b) => a - b);
  const medio = Math.floor(ordenados.length / 2);
  return ordenados.length % 2 ? ordenados[medio] : (ordenados[medio - 1] + ordenados[medio]) / 2;
}

export function resumirPerfilSocial(muestra: MuestraSocial[]) {
  const formatos = new Map<keyof typeof formatoSocial, number>();
  const grupos = new Map<string, { formatos: Record<string, number>; reacciones: number[] }>();
  let primera: Date | null = null;
  let ultima: Date | null = null;
  for (const fila of muestra) {
    const tipo = claveFormatoSocial(fila.tipo);
    const mes = fechaBogota.format(fila.publicadaEn);
    const grupo = grupos.get(mes) ?? { formatos: {}, reacciones: [] };
    grupo.formatos[tipo] = (grupo.formatos[tipo] ?? 0) + 1;
    if (fila.reacciones !== null) grupo.reacciones.push(fila.reacciones);
    grupos.set(mes, grupo);
    formatos.set(tipo, (formatos.get(tipo) ?? 0) + 1);
    if (!primera || fila.publicadaEn < primera) primera = fila.publicadaEn;
    if (!ultima || fila.publicadaEn > ultima) ultima = fila.publicadaEn;
  }
  const totales = metricasPublicacionSocial("Me gusta").map(({ campo }) => {
    const valores = muestra.flatMap((fila) => fila[campo] ?? []);
    return { campo, total: valores.reduce((a, b) => a + b, 0), cobertura: valores.length,
      mediana: campo === "reacciones" ? medianaSocial(valores) : null };
  });
  const engagement = muestra.flatMap(({ reacciones, seguidores }) => calcularEngagement(reacciones, seguidores) ?? []);
  const series = [...formatos].map(([tipo, cantidad]) => ({ tipo, cantidad, ...formatoSocial[tipo] }));
  const meses = [...grupos].sort(([a], [b]) => a.localeCompare(b)).map(([mes, grupo]) => ({
    ...Object.fromEntries(series.map(({ tipo }) => [tipo, grupo.formatos[tipo] ?? 0])),
    mes, publicaciones: Object.values(grupo.formatos).reduce((total, cantidad) => total + cantidad, 0),
    mediana: medianaSocial(grupo.reacciones),
  }));
  if (!primera || !ultima) return null;
  const ultimaCaptura = muestra.reduce<MuestraSocial | null>((previa, fila) => {
    if (fila.seguidores === null || !fila.capturadaEn) return previa;
    return !previa?.capturadaEn || fila.capturadaEn > previa.capturadaEn ? fila : previa;
  }, null);
  return { publicaciones: muestra.length, primera, ultima, totales, series, meses, ultimaCaptura,
    engagement: medianaSocial(engagement), coberturaEngagement: engagement.length };
}
