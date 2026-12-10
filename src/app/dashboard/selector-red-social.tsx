import Link from "next/link";
import { nombrePlataforma, type PlataformaPublica } from "@/lib/ingesta-social";

const redes = { instagram: "Instagram", ...nombrePlataforma };
export type RedPanel = "instagram" | PlataformaPublica;

export function SelectorRedSocial({ red, ruta, parametros = {}, vinculadas = [] }: {
  red: RedPanel; ruta: string; parametros?: Record<string, string>; vinculadas?: RedPanel[];
}) {
  return <nav className="flex flex-wrap gap-2" aria-label="Red social">
    {(Object.keys(redes) as RedPanel[]).map((canal) => (
      <Link key={canal} href={ruta + "?" + new URLSearchParams({ ...parametros, red: canal })}
        aria-current={canal === red ? "page" : undefined}
        className="rounded-md border border-white/10 px-3 py-1.5 text-sm text-zinc-300 aria-[current=page]:bg-violet-700 aria-[current=page]:text-white">
        {redes[canal]}{vinculadas.includes(canal) && <span className="ml-1 text-xs" aria-label="Perfil vinculado">✓</span>}
      </Link>
    ))}
  </nav>;
}
