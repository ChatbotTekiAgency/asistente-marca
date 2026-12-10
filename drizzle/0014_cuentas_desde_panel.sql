ALTER TABLE "cuentas" ALTER COLUMN "ig_user_id" DROP NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "cuentas_username_normalizado_idx" ON "cuentas" USING btree (lower("username"));