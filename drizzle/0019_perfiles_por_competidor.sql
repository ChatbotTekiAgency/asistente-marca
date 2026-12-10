CREATE UNIQUE INDEX "competidores_cuenta_id_idx" ON "competidores" USING btree ("cuenta_id","id");--> statement-breakpoint
ALTER TABLE "perfiles_sociales" ADD COLUMN "competidor_id" uuid;--> statement-breakpoint
ALTER TABLE "perfiles_sociales" ADD CONSTRAINT "perfiles_sociales_competidor_cuenta_fk" FOREIGN KEY ("cuenta_id","competidor_id") REFERENCES "public"."competidores"("cuenta_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "perfiles_sociales_competidor_idx" ON "perfiles_sociales" USING btree ("competidor_id");--> statement-breakpoint
ALTER TABLE "perfiles_sociales" ADD CONSTRAINT "perfiles_sociales_competidor_externo" CHECK ("perfiles_sociales"."competidor_id" IS NULL OR "perfiles_sociales"."rol" <> 'propio');
--> statement-breakpoint
UPDATE "perfiles_sociales" AS perfil
SET "competidor_id" = competidor.id
FROM "competidores" AS competidor
WHERE perfil.plataforma = 'instagram' AND perfil.rol <> 'propio'
  AND perfil.cuenta_id = competidor.cuenta_id AND perfil.username = competidor.username;
