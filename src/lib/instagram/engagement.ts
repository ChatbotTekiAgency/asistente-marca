export function calcularEngagement(likes: number | string | null, seguidores: number | string | null): number | null {
  if (likes === null || seguidores === null) return null;
  const numerator = Number(likes);
  const denominator = Number(seguidores);
  if (!Number.isFinite(numerator) || !Number.isFinite(denominator) || numerator < 0 || denominator <= 0) return null;
  return numerator / denominator * 100;
}
