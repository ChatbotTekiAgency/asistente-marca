import { leerPublicacionesSociales } from "@/lib/ingesta-social-servidor";
import { nombrePlataforma, type PlataformaPublica } from "@/lib/ingesta-social";

const numeros = new Intl.NumberFormat("es-CO", { maximumFractionDigits: 2 });

export async function ComparacionSocial({ cuentaId, red }: { cuentaId: string; red: PlataformaPublica }) {
  const publicaciones = await leerPublicacionesSociales(cuentaId, { plataforma: red, limite: 100 });
  const grupos = Map.groupBy(publicaciones, (fila) => fila.publicacion.perfilId);
  const reacciones = red === "facebook" || red === "linkedin" ? "Reacciones" : "Me gusta";
  const metricas = [
    ["reacciones", reacciones], ["compartidos", "Compartidos"], ["reproducciones", "Reproducciones"],
  ] as const;
  const visibles = metricas.filter(([key]) => publicaciones.some((fila) => fila.captura?.[key] != null));
  if (!publicaciones.length) return <p className="text-sm text-zinc-400">Todavía no hay publicaciones de {nombrePlataforma[red]} para comparar.</p>;
  return <div className="space-y-2 rounded-xl border border-white/10 p-4">
    <h2 className="text-lg font-semibold">Comparación en {nombrePlataforma[red]}</h2>
    <p className="text-sm text-zinc-400">Hasta 100 publicaciones recientes de esta red. Las columnas muestran la mediana y cuántas publicaciones tienen ese dato.</p>
    <div className="overflow-auto"><table className="w-full text-left text-sm">
      <thead><tr>{["Perfil", "Clasificación", "Publicaciones", ...visibles.map(([, label]) => label)]
        .map((label) => <th key={label} scope="col" className="p-2">{label}</th>)}</tr></thead>
      <tbody>{[...grupos.entries()].map(([id, filas]) => {
        const { username, rol, marcaExterna, cuentaExterna } = filas[0];
        const nombre = marcaExterna || cuentaExterna;
        return <tr key={id} className="border-t border-white/10">
          <td className="p-2">{nombre ? nombre + " · " : ""}@{username}</td>
          <td className="p-2">{rol === "propio" ? "Cuenta propia" : rol === "competidor" ? "Competidor" : "Referente"}</td>
          <td className="p-2">{filas.length}</td>
          {visibles.map(([key]) => {
            const valores = filas.flatMap((fila) => fila.captura?.[key] ?? []).sort((a, b) => a - b);
            const medio = Math.floor(valores.length / 2);
            const mediana = valores.length % 2 ? valores[medio] : (valores[medio - 1] + valores[medio]) / 2;
            return <td key={key} className="p-2">{valores.length ? numeros.format(mediana) + " (" + valores.length + "/" + filas.length + ")" : "Sin datos"}</td>;
          })}
        </tr>;
      })}</tbody>
    </table></div>
  </div>;
}
