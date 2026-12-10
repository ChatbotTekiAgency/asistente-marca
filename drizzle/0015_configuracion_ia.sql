CREATE TABLE "configuracion_ia" (
	"modulo" text PRIMARY KEY NOT NULL,
	"valores" jsonb NOT NULL,
	"revision" uuid DEFAULT gen_random_uuid() NOT NULL
);
