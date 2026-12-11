"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { getCuentaActiva } from "@/lib/accounts/active-account";
import { leerChat } from "@/lib/chat/neon";

export async function nuevaConversacion(): Promise<string> {
  let id: string;
  try {
    const cuenta = await getCuentaActiva();
    if (!cuenta) return "Selecciona una cuenta activa para crear una conversación.";
    id = await leerChat.crear(cuenta.id);
  } catch {
    return "No se pudo crear la conversación. Intenta de nuevo.";
  }
  redirect(`/dashboard/chat?conversacion=${id}`);
}

export async function eliminarConversacion(cuentaEsperada: string, conversacionId: string): Promise<string> {
  try {
    const cuenta = await getCuentaActiva();
    if (!cuenta || cuenta.id !== cuentaEsperada || !z.uuid().safeParse(conversacionId).success) {
      return "Vuelve a abrir la conversación en la cuenta activa.";
    }
    if (!await leerChat.eliminar(cuenta.id, conversacionId)) return "Esta conversación ya no está disponible.";
  } catch {
    return "No se pudo eliminar la conversación. Intenta de nuevo.";
  }
  redirect("/dashboard/chat");
}
