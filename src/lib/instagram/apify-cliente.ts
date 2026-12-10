import "server-only";

import { ApifyClient } from "apify-client";
import { z } from "zod";
import { usuarioInstagram } from "./usuario";

export const TIMEOUT_ACTOR_SECS = 120;
const campos = [
  "id", "shortCode", "type", "caption", "hashtags", "url", "timestamp",
  "displayUrl", "ownerFollowersCount", "reach", "ownerUsername", "likesCount", "videoPlayCount",
];

export function crearClienteApify(token: string, timeoutSecs: number) {
  return new ApifyClient({ token, timeoutMaxSecs: timeoutSecs, maxRetries: 0 });
}

export function iniciarInstagram(cliente: ApifyClient, username: string, limite: number, maxTotalChargeUsd?: number) {
  const usuario = usuarioInstagram.parse(username);
  return cliente.actor("apify/instagram-scraper").start({
    directUrls: [`https://www.instagram.com/${usuario}/`], resultsType: "posts", addParentData: true, resultsLimit: limite,
  }, { runTimeoutSecs: TIMEOUT_ACTOR_SECS, ...(maxTotalChargeUsd === undefined ? {} : {
    maxTotalChargeUsd, maxItems: limite, restartOnError: false,
  }) });
}

export async function leerDatasetInstagram(cliente: ApifyClient, datasetId: string, limite: number) {
  const { items } = await cliente.dataset(datasetId).listItems({ fields: campos, limit: limite });
  return items;
}

const detallePerfil = z.object({
  username: usuarioInstagram,
  followersCount: z.number().int().nonnegative(),
});

export async function consultarSeguidoresInstagram(cliente: ApifyClient, username: string, maxTotalChargeUsd: number) {
  const usuario = usuarioInstagram.parse(username);
  const corrida = await cliente.actor("apify/instagram-scraper").call({
    directUrls: [`https://www.instagram.com/${usuario}/`], resultsType: "details",
  }, { maxTotalChargeUsd, maxItems: 1, runTimeoutSecs: 40, waitSecs: 50, restartOnError: false });
  if (corrida.status !== "SUCCEEDED") return null;
  const { items } = await cliente.dataset(corrida.defaultDatasetId).listItems({
    fields: ["username", "followersCount"], limit: 1,
  });
  const perfil = detallePerfil.safeParse(items[0]);
  return perfil.success && perfil.data.username === usuario ? perfil.data.followersCount : null;
}
