import { z } from "zod";

export const usuarioInstagram = z.string().regex(/^[a-z0-9._]{1,30}$/i)
  .transform((usuario) => usuario.toLowerCase());

const rutasInstagram = new Set(["accounts", "about", "api", "direct", "explore", "p", "reel", "reels", "stories", "tv", "web"]);
const perfilUrl = /^(?:https?:\/\/)?(?:www\.)?instagram\.com\/([a-z0-9._]{1,30})\/?(?:[?#][^\s]*)?$/i;
export const perfilInstagram = z.string().trim().max(512).transform((entrada) =>
  perfilUrl.exec(entrada)?.[1] ?? entrada.replace(/^@/, ""),
).pipe(usuarioInstagram).refine(
  (username) => !rutasInstagram.has(username) && /[a-z0-9_]/.test(username),
  "Escribe el usuario o la URL de un perfil de Instagram.",
);
