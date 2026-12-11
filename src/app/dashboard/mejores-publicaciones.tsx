import { numero } from "./analitica/presentacion";

export function MejoresPublicaciones({ metrica, publicaciones, sinPerfil = false }: {
  metrica: string;
  publicaciones: { id: string; url: string; texto: string | null; formato: string; valor: number | string | null }[];
  sinPerfil?: boolean;
}) {
  return <section className="space-y-3 rounded-xl border border-white/10 bg-zinc-900 p-4">
    <h3 className="text-lg font-semibold">Mejores publicaciones</h3>
    {publicaciones.length === 0 ? <p className="text-sm text-zinc-400">
      {sinPerfil ? "Vincula un perfil y trae publicaciones para ver el ranking."
        : "No hay publicaciones con datos de " + metrica.toLowerCase() + " en esta selección."}
    </p> : <div className="overflow-x-auto">
      <table className="w-full text-left text-sm [&_td]:p-2 [&_th]:p-2">
        <thead><tr><th scope="col">Publicación</th><th scope="col">Formato</th><th scope="col">{metrica}</th></tr></thead>
        <tbody>{publicaciones.map(({ id, url, texto, formato, valor }) => <tr key={id} className="border-t">
          <td className="min-w-52 max-w-md"><a className="text-violet-200 hover:underline" href={url}
            target="_blank" rel="noreferrer">{texto?.trim().slice(0, 160) || "Ver publicación"}</a></td>
          <td className="whitespace-nowrap">{formato}</td>
          <td>{numero(valor)}</td>
        </tr>)}</tbody>
      </table>
    </div>}
  </section>;
}
