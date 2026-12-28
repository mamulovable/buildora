ALTER TYPE "public"."credit_reason" ADD VALUE IF NOT EXISTS 'ltd';
ALTER TYPE "public"."admin_audit_action" ADD VALUE IF NOT EXISTS 'ltd';

DO $$ BEGIN
  CREATE TYPE "public"."ltd_code_status" AS ENUM ('unused', 'redeemed', 'revoked');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

CREATE TABLE IF NOT EXISTS "ltd_plans" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "slug" text NOT NULL,
  "name" text NOT NULL,
  "description" text DEFAULT '' NOT NULL,
  "price_usd" integer DEFAULT 0 NOT NULL,
  "entitlement" text DEFAULT 'starter' NOT NULL,
  "max_projects" integer DEFAULT 3 NOT NULL,
  "max_screens" integer DEFAULT 5 NOT NULL,
  "monthly_credits" integer DEFAULT 150 NOT NULL,
  "features" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "native_formats" jsonb DEFAULT '[]'::jsonb NOT NULL,
  "active" boolean DEFAULT true NOT NULL,
  "sort_order" integer DEFAULT 0 NOT NULL,
  "created_at" timestamp DEFAULT now() NOT NULL,
  "updated_at" timestamp DEFAULT now() NOT NULL,
  CONSTRAINT "ltd_plans_slug_unique" UNIQUE("slug")
);

CREATE TABLE IF NOT EXISTS "ltd_codes" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "code" text NOT NULL,
  "plan_id" uuid NOT NULL REFERENCES "public"."ltd_plans"("id") ON DELETE restrict,
  "status" "public"."ltd_code_status" DEFAULT 'unused' NOT NULL,
  "batch_id" uuid,
  "note" text,
  "created_by" integer REFERENCES "public"."users"("id") ON DELETE set null,
  "redeemed_by" integer REFERENCES "public"."users"("id") ON DELETE set null,
  "redeemed_at" timestamp,
  "created_at" timestamp DEFAULT now() NOT NULL,
  CONSTRAINT "ltd_codes_code_unique" UNIQUE("code")
);

CREATE INDEX IF NOT EXISTS "ltd_codes_plan_id_idx" ON "ltd_codes" USING btree ("plan_id");
CREATE INDEX IF NOT EXISTS "ltd_codes_status_idx" ON "ltd_codes" USING btree ("status");
CREATE INDEX IF NOT EXISTS "ltd_codes_batch_id_idx" ON "ltd_codes" USING btree ("batch_id");
CREATE INDEX IF NOT EXISTS "ltd_codes_redeemed_by_idx" ON "ltd_codes" USING btree ("redeemed_by");

ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "ltd_plan_id" uuid;
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "ltd_code_id" uuid;
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "ltd_redeemed_at" timestamp;

DO $$ BEGIN
  ALTER TABLE "users" ADD CONSTRAINT "users_ltd_plan_id_ltd_plans_id_fk"
    FOREIGN KEY ("ltd_plan_id") REFERENCES "public"."ltd_plans"("id") ON DELETE set null ON UPDATE no action;
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  ALTER TABLE "users" ADD CONSTRAINT "users_ltd_code_id_ltd_codes_id_fk"
    FOREIGN KEY ("ltd_code_id") REFERENCES "public"."ltd_codes"("id") ON DELETE set null ON UPDATE no action;
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

CREATE INDEX IF NOT EXISTS "users_ltd_plan_id_idx" ON "users" USING btree ("ltd_plan_id");

INSERT INTO "ltd_plans" (
  "slug", "name", "description", "price_usd", "entitlement",
  "max_projects", "max_screens", "monthly_credits", "features", "native_formats",
  "active", "sort_order"
) VALUES
(
  'ltd-starter',
  'Starter',
  'Lifetime Starter: 3 active projects, 150 AI credits/month, multi-screen visual canvas, Light & Dark themes, live phone & QR preview, Code view, and local storage.',
  129,
  'starter',
  3,
  5,
  150,
  '{"canvas":true,"themes":true,"preview":true,"codeView":true,"localStorage":true,"cloudBackend":false,"customDomain":false,"powers":false,"codeExport":false,"githubPush":false,"appPublish":false,"ops":false,"priorityBuilds":false,"byok":false,"commercialRights":false}'::jsonb,
  '[]'::jsonb,
  true,
  1
),
(
  'ltd-pro',
  'Pro',
  'Lifetime Pro: 10 active projects, 400 AI credits/month, everything in Starter plus Cloud Backend, custom domain publishing, Powers, full Code Export, and App Publish.',
  249,
  'pro',
  10,
  10,
  400,
  '{"canvas":true,"themes":true,"preview":true,"codeView":true,"localStorage":true,"cloudBackend":true,"customDomain":true,"powers":true,"codeExport":true,"githubPush":true,"appPublish":true,"ops":false,"priorityBuilds":false,"byok":false,"commercialRights":false}'::jsonb,
  '["apk","aab","ipa"]'::jsonb,
  true,
  2
),
(
  'ltd-agency',
  'Agency',
  'Lifetime Agency: 25 active projects, 1,000 AI credits/month, optional BYOK, everything in Pro plus Ops tools, priority builds, and commercial/client rights.',
  399,
  'agency',
  25,
  10,
  1000,
  '{"canvas":true,"themes":true,"preview":true,"codeView":true,"localStorage":true,"cloudBackend":true,"customDomain":true,"powers":true,"codeExport":true,"githubPush":true,"appPublish":true,"ops":true,"priorityBuilds":true,"byok":true,"commercialRights":true}'::jsonb,
  '["apk","aab","ipa"]'::jsonb,
  true,
  3
)
ON CONFLICT ("slug") DO NOTHING;
