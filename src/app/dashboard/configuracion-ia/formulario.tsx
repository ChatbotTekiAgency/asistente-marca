"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { modulosIa, type ModuloIa } from "@/lib/configuracion-ia/campos";
import { guardarConfiguracionIa } from "./acciones";

export function FormularioIa({ modulo, valores, revision }: {
  modulo: ModuloIa; valores: Record<string, string>; revision: string;
}) {
  const [estado, guardar, pendiente] = useActionState(guardarConfiguracionIa.bind(null, modulo), null);
  const { titulo, campos } = modulosIa[modulo];
  return (
    <details className="rounded-xl border border-white/10 bg-zinc-900 p-4 sm:p-5">
      <summary className="cursor-pointer text-lg font-semibold">{titulo}</summary>
      <form action={guardar} className="mt-4 space-y-4">
        <input type="hidden" name="revision" value={revision} />
        <fieldset key={revision} disabled={pendiente} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {campos.map(({ clave, tipo, etiqueta, min, max, paso }) => (
            <label key={clave} className="grid min-w-0 gap-1 text-sm">
              {etiqueta}
              <Input name={clave} type={tipo === "numero" ? "number" : "text"} defaultValue={valores[clave]}
                min={min} max={max} step={tipo === "numero" && paso !== 1 ? "any" : paso}
                maxLength={tipo === "texto" ? 100 : 128} required={tipo !== "texto"} />
            </label>
          ))}
        </fieldset>
        <Button type="submit" disabled={pendiente}>{pendiente ? "Guardando…" : "Guardar cambios"}</Button>
        {estado && <p role={estado.ok ? "status" : "alert"} className={estado.ok ? "text-emerald-300" : "text-red-300"}>{estado.mensaje}</p>}
      </form>
    </details>
  );
}
