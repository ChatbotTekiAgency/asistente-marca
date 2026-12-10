UPDATE "perfiles_marca" AS perfil
SET "pilares" = (
  SELECT jsonb_agg(CASE WHEN jsonb_typeof(pilar) = 'object' AND NOT (pilar ? 'redes')
    THEN pilar || '{"redes":[]}'::jsonb ELSE pilar END ORDER BY posicion)
  FROM jsonb_array_elements(perfil.pilares) WITH ORDINALITY AS elemento(pilar, posicion)
)
WHERE EXISTS (
  SELECT 1 FROM jsonb_array_elements(CASE WHEN jsonb_typeof(perfil.pilares) = 'array'
    THEN perfil.pilares ELSE '[]'::jsonb END) AS elemento(pilar)
  WHERE jsonb_typeof(pilar) = 'object' AND NOT (pilar ? 'redes')
);
