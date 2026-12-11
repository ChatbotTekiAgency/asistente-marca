import { resumirPerfilSocial } from "../src/lib/analitica-social.ts";
import assert from "node:assert/strict";
import test from "node:test";
import { normalizarPublicacion, perfilPublico } from "../src/lib/ingesta-social.ts";

test("limita los perfiles a su dominio y separa parámetros de seguimiento", () => {
  assert.equal(perfilPublico("facebook", "https://www.facebook.com/yamahamundoyamaha/?locale=es_LA")?.url,
    "https://www.facebook.com/yamahamundoyamaha");
  assert.equal(perfilPublico("facebook", "https://facebook.com.ejemplo.com/yamaha"), null);
  assert.equal(perfilPublico("linkedin", "https://www.linkedin.com/in/alguien"), null);
});

test("conserva ceros y desconoce alcance y campos ausentes al normalizar resultados", () => {
  const resultado = normalizarPublicacion("tiktok", "mundoyamahaofficial", {
    id: "100", text: "Video", createTimeISO: "2026-12-01T00:00:00Z",
    webVideoUrl: "https://www.tiktok.com/@mundoyamahaofficial/video/100",
    authorMeta: { name: "mundoyamahaofficial", fans: 36 }, diggCount: 0, playCount: 20, commentCount: 12,
  });
  assert.equal(resultado?.reacciones, 0);
  assert.equal(resultado?.seguidores, 36);
  assert.equal(resultado?.compartidos, null);
  assert.equal(resultado?.comentarios, 12);
  assert.equal(resultado?.guardados, null);
  assert.equal(Object.hasOwn(resultado ?? {}, "alcance"), false);
  assert.equal(normalizarPublicacion("facebook", "otra", {
    postId: "1", pageName: "yamahamundoyamaha", url: "https://www.facebook.com/yamahamundoyamaha/posts/1",
    time: "2026-12-01T00:00:00Z",
  }), null);
});

test("usa la compañía autora y los campos publicados del adaptador de LinkedIn", () => {
  const base = { type: "post", id: "1", post_url: "https://www.linkedin.com/posts/apify_1",
    posted_at: "2026-12-01T00:00:00.000Z", author: { linkedinUrl: "https://www.linkedin.com/company/apify", followers: 18 },
    engagement: { likes: 1, comments: 12, shares: null } };
  assert.equal(normalizarPublicacion("linkedin", "apify", base)?.reacciones, 1);
  assert.equal(normalizarPublicacion("linkedin", "apify", base)?.comentarios, 12);
  assert.equal(normalizarPublicacion("linkedin", "otra", base), null);
});

test("resume toda la selección por mes de Bogotá y distingue ceros de datos ausentes", () => {
  const numeros = { compartidos: null, reproducciones: null, seguidores: null };
  const filas = Array.from({ length: 103 }, (_, indice) => ({
    ...numeros, publicadaEn: new Date("2026-04-01T04:50:00Z"), tipo: "texto",
    reacciones: indice === 0 ? 0 : null,
  }));
  const informe = resumirPerfilSocial([...filas, {
    ...numeros, tipo: "video", publicadaEn: new Date("2026-04-01T05:00:00Z"), reacciones: 4, seguidores: 20,
  }]);
  assert.equal(informe?.publicaciones, 104);
  assert.deepEqual(informe?.meses.map(({ mes, mediana }) => [mes, mediana]), [["2026-03", 0], ["2026-04", 4]]);
  assert.deepEqual(informe?.totales[0], { campo: "reacciones", total: 4, cobertura: 2, mediana: 2 });
  assert.equal(informe?.totales.find(({ campo }) => campo === "compartidos")?.cobertura, 0);
  assert.equal(informe?.engagement, 20);
});
