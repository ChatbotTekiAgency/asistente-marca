ALTER TABLE "competidores" DROP CONSTRAINT "competidores_estado_cupo";--> statement-breakpoint
DROP INDEX "competidores_cuenta_cupo_idx";--> statement-breakpoint
ALTER TABLE "competidores" ADD COLUMN "tipo" text DEFAULT 'competidor' NOT NULL;--> statement-breakpoint
ALTER TABLE "metricas_post" ADD COLUMN "seguidores" bigint;--> statement-breakpoint
ALTER TABLE "metricas_post" ADD COLUMN "alcance" bigint;--> statement-breakpoint
ALTER TABLE "metricas_post_competidor" ADD COLUMN "seguidores" bigint;--> statement-breakpoint
ALTER TABLE "metricas_post_competidor" ADD COLUMN "alcance" bigint;--> statement-breakpoint
ALTER TABLE "competidores" ADD CONSTRAINT "inspiracion_tipo_valido" CHECK ("competidores"."tipo" IN ('competidor', 'referente'));