CREATE TABLE "capturas_sociales" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"publicacion_id" uuid NOT NULL,
	"corrida_id" text NOT NULL,
	"capturada_en" timestamp with time zone NOT NULL,
	"reacciones" bigint,
	"compartidos" bigint,
	"reproducciones" bigint,
	"seguidores" bigint,
	"alcance" bigint
);
--> statement-breakpoint
CREATE TABLE "corridas_sociales" (
	"id" text PRIMARY KEY NOT NULL,
	"perfil_id" uuid NOT NULL,
	"actor" text NOT NULL,
	"solicitadas" integer NOT NULL,
	"importadas" integer NOT NULL,
	"costo_usd" double precision,
	"iniciada_en" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "perfiles_sociales" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"cuenta_id" uuid NOT NULL,
	"plataforma" text NOT NULL,
	"rol" text NOT NULL,
	"username" text NOT NULL,
	"url" text NOT NULL,
	"externo_id" text,
	"reservado_hasta" timestamp with time zone,
	CONSTRAINT "perfiles_sociales_plataforma_valida" CHECK ("perfiles_sociales"."plataforma" IN ('instagram','facebook','tiktok','linkedin','x')),
	CONSTRAINT "perfiles_sociales_rol_valido" CHECK ("perfiles_sociales"."rol" IN ('propio','competidor','referente'))
);
--> statement-breakpoint
CREATE TABLE "publicaciones_sociales" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"perfil_id" uuid NOT NULL,
	"externo_id" text NOT NULL,
	"url" text NOT NULL,
	"publicada_en" timestamp with time zone NOT NULL,
	"texto" text,
	"tipo" text NOT NULL,
	"medios" text[] NOT NULL
);
--> statement-breakpoint
ALTER TABLE "capturas_sociales" ADD CONSTRAINT "capturas_sociales_publicacion_id_publicaciones_sociales_id_fk" FOREIGN KEY ("publicacion_id") REFERENCES "public"."publicaciones_sociales"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "corridas_sociales" ADD CONSTRAINT "corridas_sociales_perfil_id_perfiles_sociales_id_fk" FOREIGN KEY ("perfil_id") REFERENCES "public"."perfiles_sociales"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "perfiles_sociales" ADD CONSTRAINT "perfiles_sociales_cuenta_id_cuentas_id_fk" FOREIGN KEY ("cuenta_id") REFERENCES "public"."cuentas"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "publicaciones_sociales" ADD CONSTRAINT "publicaciones_sociales_perfil_id_perfiles_sociales_id_fk" FOREIGN KEY ("perfil_id") REFERENCES "public"."perfiles_sociales"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "capturas_sociales_corrida_idx" ON "capturas_sociales" USING btree ("publicacion_id","corrida_id");--> statement-breakpoint
CREATE INDEX "capturas_sociales_fecha_idx" ON "capturas_sociales" USING btree ("publicacion_id","capturada_en" DESC NULLS LAST);--> statement-breakpoint
CREATE UNIQUE INDEX "perfiles_sociales_identidad_idx" ON "perfiles_sociales" USING btree ("cuenta_id","plataforma","username");--> statement-breakpoint
CREATE UNIQUE INDEX "publicaciones_sociales_identidad_idx" ON "publicaciones_sociales" USING btree ("perfil_id","externo_id");--> statement-breakpoint
CREATE INDEX "publicaciones_sociales_fecha_idx" ON "publicaciones_sociales" USING btree ("perfil_id","publicada_en" DESC NULLS LAST);
--> statement-breakpoint
INSERT INTO "perfiles_sociales" ("cuenta_id", "plataforma", "rol", "username", "url", "externo_id")
SELECT "id", 'instagram', 'propio', "username", 'https://www.instagram.com/' || "username" || '/', "ig_user_id"
FROM "cuentas";
--> statement-breakpoint
INSERT INTO "perfiles_sociales" ("cuenta_id", "plataforma", "rol", "username", "url")
SELECT "cuenta_id", 'instagram', "tipo", "username", "url" FROM "competidores"
ON CONFLICT ("cuenta_id", "plataforma", "username") DO NOTHING;
