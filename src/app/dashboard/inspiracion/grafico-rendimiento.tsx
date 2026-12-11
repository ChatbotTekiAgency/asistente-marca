import { numero } from "../analitica/presentacion";

export function GraficoRendimiento({ cuentas, metrica = "Me gusta" }: {
  cuentas: { id: string; nombre: string; mediana: number | null; conInteracciones: number; publicaciones: number }[];
  metrica?: string;
}) {
  const escala = Math.max(1, ...cuentas.map(({ mediana }) => mediana ?? 0));

  return <section className="space-y-3 rounded-lg border p-4" aria-labelledby="rendimiento-comparacion">
    <h3 id="rendimiento-comparacion" className="font-semibold">Rendimiento por cuenta</h3>
    <p className="text-sm text-muted-foreground">Mediana de {metrica.toLowerCase()} por publicación en el intervalo seleccionado.</p>
    <ul className="space-y-3">
      {cuentas.length === 0 && <li className="text-sm text-zinc-400">Todavía no hay perfiles para comparar en esta red.</li>}
      {cuentas.map(({ id, nombre, mediana, conInteracciones, publicaciones }) => <li key={id}
        className="grid gap-1 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_minmax(0,1fr)] sm:items-center sm:gap-4">
        <span className="break-words text-sm font-medium">{nombre}</span>
        <div aria-hidden="true" className="h-3 overflow-hidden rounded-full bg-muted">
          {mediana !== null && <div className="h-full rounded-full bg-violet-400"
            style={{ width: `${(mediana / escala) * 100}%` }} />}
        </div>
        <div className="text-sm sm:text-right">
          <strong>{numero(mediana)}</strong>
          <span className="ml-2 text-muted-foreground">{conInteracciones}/{publicaciones} con datos</span>
        </div>
      </li>)}
    </ul>
  </section>;
}
