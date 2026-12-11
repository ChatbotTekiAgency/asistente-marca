"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cambiarClaveAdministrativa, desbloquearConfiguracion } from "./acciones";

export function FormularioSeguridad({ cambio = false }: { cambio?: boolean }) {
  const [estado, accion, pendiente] = useActionState(cambio ? cambiarClaveAdministrativa : desbloquearConfiguracion, null);
  return <form action={accion} className="max-w-lg space-y-3 rounded-xl border p-4">
    <h2 className="font-semibold">{cambio ? "Cambiar contraseña administrativa" : "Desbloquear configuración"}</h2>
    <label className="grid gap-1 text-sm">
      {cambio ? "Contraseña actual" : "Contraseña administrativa"}
      <Input type="password" name={cambio ? "actual" : "clave"} autoComplete="current-password" maxLength={128} required />
    </label>
    {cambio && <>
      <label className="grid gap-1 text-sm">Nueva contraseña
        <Input type="password" name="nueva" autoComplete="new-password" minLength={12} maxLength={128} required />
      </label>
      <label className="grid gap-1 text-sm">Confirmar nueva contraseña
        <Input type="password" name="confirmacion" autoComplete="new-password" minLength={12} maxLength={128} required />
      </label>
    </>}
    <Button type="submit" disabled={pendiente}>{cambio ? "Cambiar contraseña" : "Desbloquear"}</Button>
    {estado && <p className="text-sm" role={estado.ok ? "status" : "alert"}>{estado.mensaje}</p>}
  </form>;
}
