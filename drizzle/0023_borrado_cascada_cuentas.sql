ALTER TABLE "capturas_sociales" DROP CONSTRAINT "capturas_sociales_publicacion_id_publicaciones_sociales_id_fk";
--> statement-breakpoint
ALTER TABLE "competidores" DROP CONSTRAINT "competidores_cuenta_id_cuentas_id_fk";
--> statement-breakpoint
ALTER TABLE "conversaciones" DROP CONSTRAINT "conversaciones_cuenta_id_cuentas_id_fk";
--> statement-breakpoint
ALTER TABLE "corridas_sociales" DROP CONSTRAINT "corridas_sociales_perfil_id_perfiles_sociales_id_fk";
--> statement-breakpoint
ALTER TABLE "cuotas_chat" DROP CONSTRAINT "cuotas_chat_cuenta_id_cuentas_id_fk";
--> statement-breakpoint
ALTER TABLE "enriquecimientos_post" DROP CONSTRAINT "enriquecimientos_post_post_id_posts_id_fk";
--> statement-breakpoint
ALTER TABLE "evaluaciones_ideas" DROP CONSTRAINT "evaluaciones_idea_fk";
--> statement-breakpoint
ALTER TABLE "evidencias_ideas" DROP CONSTRAINT "evidencias_idea_fk";
--> statement-breakpoint
ALTER TABLE "fuentes_tendencias" DROP CONSTRAINT "fuentes_tendencias_tendencia_id_resultados_tendencias_id_fk";
--> statement-breakpoint
ALTER TABLE "generaciones_ideas" DROP CONSTRAINT "generaciones_ideas_cuenta_id_cuentas_id_fk";
--> statement-breakpoint
ALTER TABLE "ideas_contenido" DROP CONSTRAINT "ideas_generacion_fk";
--> statement-breakpoint
ALTER TABLE "ingestas" DROP CONSTRAINT "ingestas_cuenta_id_cuentas_id_fk";
--> statement-breakpoint
ALTER TABLE "ingestas_competidor" DROP CONSTRAINT "ingestas_competidor_competidor_id_competidores_id_fk";
--> statement-breakpoint
ALTER TABLE "metricas_post" DROP CONSTRAINT "metricas_post_post_id_posts_id_fk";
--> statement-breakpoint
ALTER TABLE "metricas_post" DROP CONSTRAINT "metricas_post_ingesta_id_ingestas_id_fk";
--> statement-breakpoint
ALTER TABLE "metricas_post_competidor" DROP CONSTRAINT "metricas_competidor_fk_post";
--> statement-breakpoint
ALTER TABLE "metricas_post_competidor" DROP CONSTRAINT "metricas_competidor_fk_ingesta";
--> statement-breakpoint
ALTER TABLE "perfiles_marca" DROP CONSTRAINT "perfiles_marca_cuenta_id_cuentas_id_fk";
--> statement-breakpoint
ALTER TABLE "perfiles_sociales" DROP CONSTRAINT "perfiles_sociales_cuenta_id_cuentas_id_fk";
--> statement-breakpoint
ALTER TABLE "posts" DROP CONSTRAINT "posts_cuenta_id_cuentas_id_fk";
--> statement-breakpoint
ALTER TABLE "posts_competidor" DROP CONSTRAINT "posts_competidor_competidor_id_competidores_id_fk";
--> statement-breakpoint
ALTER TABLE "publicaciones_sociales" DROP CONSTRAINT "publicaciones_sociales_perfil_id_perfiles_sociales_id_fk";
--> statement-breakpoint
ALTER TABLE "reservas_ideas" DROP CONSTRAINT "reservas_ideas_cuenta_id_cuentas_id_fk";
--> statement-breakpoint
ALTER TABLE "resultados_tendencias" DROP CONSTRAINT "resultados_tendencias_solicitud_id_solicitudes_tendencias_id_fk";
--> statement-breakpoint
ALTER TABLE "solicitudes_tendencias" DROP CONSTRAINT "solicitudes_tendencias_cuenta_id_cuentas_id_fk";
--> statement-breakpoint
ALTER TABLE "capturas_sociales" ADD CONSTRAINT "capturas_sociales_publicacion_id_publicaciones_sociales_id_fk" FOREIGN KEY ("publicacion_id") REFERENCES "public"."publicaciones_sociales"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "competidores" ADD CONSTRAINT "competidores_cuenta_id_cuentas_id_fk" FOREIGN KEY ("cuenta_id") REFERENCES "public"."cuentas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "conversaciones" ADD CONSTRAINT "conversaciones_cuenta_id_cuentas_id_fk" FOREIGN KEY ("cuenta_id") REFERENCES "public"."cuentas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "corridas_sociales" ADD CONSTRAINT "corridas_sociales_perfil_id_perfiles_sociales_id_fk" FOREIGN KEY ("perfil_id") REFERENCES "public"."perfiles_sociales"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cuotas_chat" ADD CONSTRAINT "cuotas_chat_cuenta_id_cuentas_id_fk" FOREIGN KEY ("cuenta_id") REFERENCES "public"."cuentas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "enriquecimientos_post" ADD CONSTRAINT "enriquecimientos_post_post_id_posts_id_fk" FOREIGN KEY ("post_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "evaluaciones_ideas" ADD CONSTRAINT "evaluaciones_idea_fk" FOREIGN KEY ("cuenta_id","idea_id") REFERENCES "public"."ideas_contenido"("cuenta_id","id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "evidencias_ideas" ADD CONSTRAINT "evidencias_idea_fk" FOREIGN KEY ("cuenta_id","idea_id") REFERENCES "public"."ideas_contenido"("cuenta_id","id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fuentes_tendencias" ADD CONSTRAINT "fuentes_tendencias_tendencia_id_resultados_tendencias_id_fk" FOREIGN KEY ("tendencia_id") REFERENCES "public"."resultados_tendencias"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "generaciones_ideas" ADD CONSTRAINT "generaciones_ideas_cuenta_id_cuentas_id_fk" FOREIGN KEY ("cuenta_id") REFERENCES "public"."cuentas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ideas_contenido" ADD CONSTRAINT "ideas_generacion_fk" FOREIGN KEY ("cuenta_id","generacion_id") REFERENCES "public"."generaciones_ideas"("cuenta_id","id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ingestas" ADD CONSTRAINT "ingestas_cuenta_id_cuentas_id_fk" FOREIGN KEY ("cuenta_id") REFERENCES "public"."cuentas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ingestas_competidor" ADD CONSTRAINT "ingestas_competidor_competidor_id_competidores_id_fk" FOREIGN KEY ("competidor_id") REFERENCES "public"."competidores"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "metricas_post" ADD CONSTRAINT "metricas_post_post_id_posts_id_fk" FOREIGN KEY ("post_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "metricas_post" ADD CONSTRAINT "metricas_post_ingesta_id_ingestas_id_fk" FOREIGN KEY ("ingesta_id") REFERENCES "public"."ingestas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "metricas_post_competidor" ADD CONSTRAINT "metricas_competidor_fk_post" FOREIGN KEY ("competidor_id","post_id") REFERENCES "public"."posts_competidor"("competidor_id","id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "metricas_post_competidor" ADD CONSTRAINT "metricas_competidor_fk_ingesta" FOREIGN KEY ("competidor_id","ingesta_id") REFERENCES "public"."ingestas_competidor"("competidor_id","id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "perfiles_marca" ADD CONSTRAINT "perfiles_marca_cuenta_id_cuentas_id_fk" FOREIGN KEY ("cuenta_id") REFERENCES "public"."cuentas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "perfiles_sociales" ADD CONSTRAINT "perfiles_sociales_cuenta_id_cuentas_id_fk" FOREIGN KEY ("cuenta_id") REFERENCES "public"."cuentas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "posts" ADD CONSTRAINT "posts_cuenta_id_cuentas_id_fk" FOREIGN KEY ("cuenta_id") REFERENCES "public"."cuentas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "posts_competidor" ADD CONSTRAINT "posts_competidor_competidor_id_competidores_id_fk" FOREIGN KEY ("competidor_id") REFERENCES "public"."competidores"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "publicaciones_sociales" ADD CONSTRAINT "publicaciones_sociales_perfil_id_perfiles_sociales_id_fk" FOREIGN KEY ("perfil_id") REFERENCES "public"."perfiles_sociales"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reservas_ideas" ADD CONSTRAINT "reservas_ideas_cuenta_id_cuentas_id_fk" FOREIGN KEY ("cuenta_id") REFERENCES "public"."cuentas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "resultados_tendencias" ADD CONSTRAINT "resultados_tendencias_solicitud_id_solicitudes_tendencias_id_fk" FOREIGN KEY ("solicitud_id") REFERENCES "public"."solicitudes_tendencias"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "solicitudes_tendencias" ADD CONSTRAINT "solicitudes_tendencias_cuenta_id_cuentas_id_fk" FOREIGN KEY ("cuenta_id") REFERENCES "public"."cuentas"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "evidencias_ideas" DROP CONSTRAINT "evidencias_ideas_post_id_posts_id_fk";
--> statement-breakpoint
ALTER TABLE "evidencias_ideas" DROP CONSTRAINT "evidencias_ideas_post_competidor_id_posts_competidor_id_fk";
--> statement-breakpoint
ALTER TABLE "evidencias_ideas" DROP CONSTRAINT "evidencias_ideas_tendencia_id_resultados_tendencias_id_fk";
--> statement-breakpoint
ALTER TABLE "evidencias_ideas" DROP CONSTRAINT "evidencias_ideas_perfil_id_perfiles_marca_id_fk";
--> statement-breakpoint
ALTER TABLE "evidencias_ideas" DROP CONSTRAINT "evidencias_ideas_enriquecimiento_id_enriquecimientos_post_id_fk";
--> statement-breakpoint
ALTER TABLE "perfiles_sociales" DROP CONSTRAINT "perfiles_sociales_competidor_cuenta_fk";
--> statement-breakpoint
ALTER TABLE "evidencias_ideas" ADD CONSTRAINT "evidencias_ideas_post_id_posts_id_fk" FOREIGN KEY ("post_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "evidencias_ideas" ADD CONSTRAINT "evidencias_ideas_post_competidor_id_posts_competidor_id_fk" FOREIGN KEY ("post_competidor_id") REFERENCES "public"."posts_competidor"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "evidencias_ideas" ADD CONSTRAINT "evidencias_ideas_tendencia_id_resultados_tendencias_id_fk" FOREIGN KEY ("tendencia_id") REFERENCES "public"."resultados_tendencias"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "evidencias_ideas" ADD CONSTRAINT "evidencias_ideas_perfil_id_perfiles_marca_id_fk" FOREIGN KEY ("perfil_id") REFERENCES "public"."perfiles_marca"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "evidencias_ideas" ADD CONSTRAINT "evidencias_ideas_enriquecimiento_id_enriquecimientos_post_id_fk" FOREIGN KEY ("enriquecimiento_id") REFERENCES "public"."enriquecimientos_post"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "perfiles_sociales" ADD CONSTRAINT "perfiles_sociales_competidor_cuenta_fk" FOREIGN KEY ("cuenta_id","competidor_id") REFERENCES "public"."competidores"("cuenta_id","id") ON DELETE cascade ON UPDATE no action;
