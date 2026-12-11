import { z } from "zod";

export const plataformasPublicas = ["facebook", "tiktok", "linkedin", "x"] as const;
export const plataformaPublica = z.enum(plataformasPublicas);
export type PlataformaPublica = z.infer<typeof plataformaPublica>;
export const nombrePlataforma = { facebook: "Facebook", tiktok: "TikTok", linkedin: "LinkedIn", x: "X" };
export const rolSocial = z.enum(["propio", "competidor", "referente"]);

const sitios = { facebook: ["facebook.com"], tiktok: ["tiktok.com"], linkedin: ["linkedin.com"], x: ["x.com", "twitter.com"] };
const patrones = {
  facebook: /^\/([\w.-]+)\/?$/,
  tiktok: /^\/@([\w.]+)\/?$/,
  linkedin: /^\/company\/([\w.-]+)\/?$/,
  x: /^\/([\w]{1,15})\/?$/,
};

function urlPublica(plataforma: PlataformaPublica, entrada: string) {
  const url = URL.parse(entrada);
  if (!url || url.protocol !== "https:" || url.username || url.password || url.port
    || !sitios[plataforma].includes(url.hostname.replace(/^www\./, ""))) return null;
  return url;
}

export function perfilPublico(plataforma: PlataformaPublica, entrada: string) {
  const url = urlPublica(plataforma, entrada.trim());
  const username = url?.pathname.match(patrones[plataforma])?.[1]?.toLowerCase();
  if (!username || !url || ["login", "groups", "share", "home", "explore", "pages", "reels"].includes(username)) return null;
  return { username, url: url.origin + url.pathname.replace(/\/$/, "") };
}

const contador = z.number().int().nonnegative().nullish().catch(null);
const cadena = z.string().min(1).max(200);
const texto = z.string().max(20000).nullish().catch(null);
const remoto = z.url({ protocol: /^https$/ }).nullish().catch(null);
const tiktok = z.object({
  id: cadena, text: texto, createTimeISO: z.iso.datetime({ offset: true }), webVideoUrl: z.string(),
  authorMeta: z.object({ name: cadena, id: cadena.optional(), fans: contador }),
  diggCount: contador, shareCount: contador, playCount: contador, commentCount: contador, collectCount: contador,
  videoMeta: z.object({ coverUrl: remoto, originalCoverUrl: remoto }).nullish(),
  isSlideshow: z.boolean().optional(),
});
const facebook = z.object({
  postId: cadena, pageName: cadena, facebookId: cadena.optional(), url: z.string(),
  time: z.iso.datetime({ offset: true }), text: texto, likes: contador, shares: contador, comments: contador,
  media: z.array(z.object({ thumbnail: remoto, photo_image: z.object({ uri: remoto }).nullish() })).nullish().catch(null),
});
const x = z.object({
  id: cadena, url: z.string(), text: texto, createdAt: z.string(),
  author: z.object({ userName: cadena, id: cadena.optional(), followers: contador }),
  likeCount: contador, retweetCount: contador, replyCount: contador,
});
const linkedin = z.object({
  type: z.literal("post"), id: cadena, post_url: z.string(), content: texto,
  posted_at: z.iso.datetime({ offset: true }),
  author: z.object({ linkedinUrl: z.string(), followers: contador }),
  engagement: z.object({ likes: contador, shares: contador, comments: contador }).nullish(),
});
export type PublicacionSocial = {
  idExterno: string; perfilExterno?: string; url: string; publicadaEn: Date; texto: string | null;
  tipo: "video" | "carrusel" | "imagen" | "texto" | "otro"; medios: string[];
  reacciones: number | null; compartidos: number | null; reproducciones: number | null; seguidores: number | null;
  comentarios: number | null; guardados: number | null;
};

export function normalizarPublicacion(plataforma: PlataformaPublica, username: string, registro: unknown): PublicacionSocial | null {
  if (plataforma === "tiktok") {
    const r = tiktok.safeParse(registro);
    if (!r.success) return null;
    const d = r.data;
    const url = urlPublica(plataforma, d.webVideoUrl);
    if (!url || d.authorMeta.name.toLowerCase() !== username
      || !url.pathname.toLowerCase().startsWith("/@"+username+"/")) return null;
    const portada = d.videoMeta?.coverUrl ?? d.videoMeta?.originalCoverUrl;
    return { idExterno: d.id, perfilExterno: d.authorMeta.id, url: url.origin + url.pathname, publicadaEn: new Date(d.createTimeISO),
      texto: d.text ?? null, tipo: d.isSlideshow ? "carrusel" : "video", medios: portada ? [portada] : [],
      reacciones: d.diggCount ?? null, compartidos: d.shareCount ?? null, reproducciones: d.playCount ?? null, seguidores: d.authorMeta.fans ?? null,
      comentarios: d.commentCount ?? null, guardados: d.collectCount ?? null };
  }
  if (plataforma === "facebook") {
    const r = facebook.safeParse(registro);
    if (!r.success) return null;
    const d = r.data;
    const url = urlPublica(plataforma, d.url);
    if (!url || d.pageName.toLowerCase() !== username) return null;
    const medios = (d.media ?? []).flatMap((m) => m.photo_image?.uri ?? m.thumbnail ?? []);
    const fotos = new Set((d.media ?? []).flatMap((m) => m.photo_image?.uri ?? []));
    const tipo = /^(\/reels?\/|\/[^/]+\/videos\/)/.test(url.pathname) ? "video"
      : fotos.size > 1 ? "carrusel" : fotos.size === 1 ? "imagen" : d.text && !medios.length ? "texto" : "otro";
    return { idExterno: d.postId, perfilExterno: d.facebookId, url: url.origin + url.pathname + url.search,
      publicadaEn: new Date(d.time), texto: d.text ?? null, tipo, medios,
      reacciones: d.likes ?? null, compartidos: d.shares ?? null, reproducciones: null, seguidores: null,
      comentarios: d.comments ?? null, guardados: null };
  }
  if (plataforma === "x") {
    const r = x.safeParse(registro);
    if (!r.success) return null;
    const d = r.data;
    const url = urlPublica(plataforma, d.url);
    const publicadaEn = new Date(d.createdAt);
    if (!url || d.author.userName.toLowerCase() !== username || !Number.isFinite(publicadaEn.getTime())) return null;
    return { idExterno: d.id, perfilExterno: d.author.id, url: url.origin + url.pathname, publicadaEn,
      texto: d.text ?? null, tipo: "otro", medios: [], reacciones: d.likeCount ?? null,
      compartidos: d.retweetCount ?? null, reproducciones: null, seguidores: d.author.followers ?? null,
      comentarios: d.replyCount ?? null, guardados: null };
  }
  const r = linkedin.safeParse(registro);
  if (!r.success) return null;
  const d = r.data;
  const url = urlPublica(plataforma, d.post_url);
  if (!url || perfilPublico(plataforma, d.author.linkedinUrl)?.username !== username) return null;
  return { idExterno: d.id, url: url.origin + url.pathname, publicadaEn: new Date(d.posted_at),
    texto: d.content ?? null, tipo: "otro", medios: [], reacciones: d.engagement?.likes ?? null,
    compartidos: d.engagement?.shares ?? null, reproducciones: null, seguidores: d.author.followers ?? null,
    comentarios: d.engagement?.comments ?? null, guardados: null };
}
