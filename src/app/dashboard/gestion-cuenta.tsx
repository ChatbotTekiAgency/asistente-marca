"use client";

import { useActionState, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { crearCuenta } from "@/lib/accounts/actions";
import type { RespuestaIngesta } from "@/lib/inspiracion/corridas";
import { FormularioCaptura } from "./formulario-captura";

export function NuevaCuenta() {
  const [estado, accion, pendiente] = useActionState(crearCuenta, null);
  return (
    <details className="rounded-xl border border-white/10 bg-zinc-900 p-4">
      <summary className="cursor-pointer font-semibold">Agregar cuenta de Instagram</summary>
      <form action={accion} className="mt-3 flex flex-wrap items-end gap-3">
        <label className="grid min-w-0 flex-auto gap-1 text-sm">
          Usuario o enlace del perfil
          <Input name="perfil" placeholder="@nombre_de_la_marca" maxLength={512} required disabled={pendiente} />
        </label>
        <label className="grid gap-1 text-sm">
          Contraseña administrativa
          <Input type="password" name="claveAdministrativa" autoComplete="current-password" maxLength={128} required disabled={pendiente} />
        </label>
        <Button type="submit" disabled={pendiente}>{pendiente ? "Guardando…" : "Crear cuenta"}</Button>
      </form>
      {estado && <p className={`mt-3 text-sm ${estado.ok ? "text-emerald-300" : "text-red-300"}`}
        role={estado.ok ? "status" : "alert"}>{estado.mensaje}</p>}
    </details>
  );
}

export function CapturaCuenta({ username, maxUsd, capturarAction }: {
  username: string;
  maxUsd: number | null;
  capturarAction: (limite: number) => Promise<RespuestaIngesta>;
}) {
  const [pendiente, iniciar] = useTransition();
  const [respuesta, setRespuesta] = useState<RespuestaIngesta>();
  return (
    <Card className="border border-white/10 bg-zinc-900">
      <CardHeader><h2 className="font-semibold">Traer publicaciones de @{username}</h2></CardHeader>
      <CardContent className="space-y-3">
        {maxUsd === null ? <p className="text-sm text-zinc-400">La captura manual de Apify no está habilitada.</p> :
          <FormularioCaptura limite={50} maxUsd={maxUsd} pendiente={pendiente} capturar={(limite) => {
            setRespuesta(undefined);
            iniciar(async () => {
              try { setRespuesta(await capturarAction(limite)); }
              catch { setRespuesta({ ok: false, mensaje: "Se interrumpió la conexión. Recarga para comprobar si se guardó la captura." }); }
            });
          }} />}
        {pendiente && <p role="status" className="text-sm text-zinc-300">Consultando Apify. Mantén esta página abierta mientras se guardan las publicaciones.</p>}
        {respuesta && <div role={respuesta.ok ? "status" : "alert"} className={`text-sm ${respuesta.ok ? "text-emerald-300" : "text-red-300"}`}>
          <p>{respuesta.mensaje}</p>
          {respuesta.resultado && <p>{respuesta.resultado.insertadas} nuevas · {respuesta.resultado.actualizadas} actualizadas · {respuesta.resultado.rechazadas} rechazadas.</p>}
        </div>}
      </CardContent>
    </Card>
  );
}
