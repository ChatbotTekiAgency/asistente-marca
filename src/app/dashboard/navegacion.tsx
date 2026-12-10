"use client";

import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";

const secciones = [
  { segmento: "chat", nombre: "Chat" },
  { segmento: "analitica", nombre: "Analítica" },
  { segmento: "inspiracion", nombre: "Inspiración" },
  { segmento: "ideas", nombre: "Ideas" },
  { segmento: "marca", nombre: "Marca" },
  { segmento: "configuracion-ia", nombre: "Configuración" },
];

export function NavegacionDashboard() {
  const actual = useSelectedLayoutSegment();

  return (
    <nav aria-label="Secciones del asistente" className="flex flex-wrap gap-1 text-sm">
      {secciones.map(({ segmento, nombre }) => (
        <Link key={nombre} href={`/dashboard/${segmento}`}
          aria-current={actual === segmento ? "page" : undefined}
          className="rounded-md px-2.5 py-2 text-zinc-300 hover:bg-zinc-800 hover:text-white focus-visible:outline-2 focus-visible:outline-violet-400 aria-[current=page]:bg-violet-500/15 aria-[current=page]:text-violet-200">
          {nombre}
        </Link>
      ))}
    </nav>
  );
}
