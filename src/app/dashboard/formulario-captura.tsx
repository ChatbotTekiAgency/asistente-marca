"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MAX_RESULTADOS_APIFY } from "@/lib/inspiracion/contrato-ingesta";

const moneda = new Intl.NumberFormat("es-CO", { style: "currency", currency: "USD", currencyDisplay: "code" });

export function FormularioCaptura({ limite, maxUsd, pendiente, capturar }: {
  limite: number;
  maxUsd: number;
  pendiente: boolean;
  capturar: (limite: number) => void;
}) {
  return (
    <form className="space-y-3" onSubmit={(event) => {
      event.preventDefault();
      const cantidad = Number(new FormData(event.currentTarget).get("cantidad"));
      if (!pendiente && Number.isInteger(cantidad) && cantidad >= 1 && cantidad <= MAX_RESULTADOS_APIFY) capturar(cantidad);
    }}>
      <div className="flex flex-wrap items-end gap-3">
        <label className="grid gap-1 text-sm">
          Cantidad de publicaciones recientes
          <Input name="cantidad" type="number" min={1} max={MAX_RESULTADOS_APIFY} step={1}
            defaultValue={limite} required disabled={pendiente} />
        </label>
        <Button type="submit" disabled={pendiente}>Traer publicaciones</Button>
      </div>
      <p className="text-sm text-zinc-400">De 1 a {MAX_RESULTADOS_APIFY}. Tope por corrida en Apify: {moneda.format(maxUsd)}.</p>
    </form>
  );
}
