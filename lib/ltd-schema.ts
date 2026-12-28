import { sql } from "drizzle-orm"

import { db, ltdPlans } from "@/db"

let ensuring: Promise<void> | null = null

const STARTER_FEATURES = {
  canvas: true,
  themes: true,
  preview: true,
  codeView: true,
  localStorage: true,
  cloudBackend: false,
  customDomain: false,
  powers: false,
  codeExport: false,
  githubPush: false,
  appPublish: false,
  ops: false,
  priorityBuilds: false,
  byok: false,
  commercialRights: false,
}

const PRO_FEATURES = {
  ...STARTER_FEATURES,
  cloudBackend: true,
  customDomain: true,
  powers: true,
  codeExport: true,
  githubPush: true,
  appPublish: true,
}

const AGENCY_FEATURES = {
  ...PRO_FEATURES,
  ops: true,
  priorityBuilds: true,
  byok: true,
  commercialRights: true,
}

/** Creates LTD tables, columns, and the three default plans when the database is behind this build. */
export function ensureLtdSchema() {
  ensuring ??= (async () => {
    await db.execute(sql`ALTER TYPE "public"."credit_reason" ADD VALUE IF NOT EXISTS 'ltd'`)
    await db.execute(sql`ALTER TYPE "public"."admin_audit_action" ADD VALUE IF NOT EXISTS 'ltd'`)
    await db.execute(sql`
      DO $$ BEGIN
        CREATE TYPE "public"."ltd_code_status" AS ENUM ('unused', 'redeemed', 'revoked');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `)
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS "ltd_plans" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
        "slug" text NOT NULL UNIQUE,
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
        "updated_at" timestamp DEFAULT now() NOT NULL
      )
    `)
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS "ltd_codes" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
        "code" text NOT NULL UNIQUE,
        "plan_id" uuid NOT NULL REFERENCES "ltd_plans"("id") ON DELETE restrict,
        "status" "public"."ltd_code_status" DEFAULT 'unused' NOT NULL,
        "batch_id" uuid,
        "note" text,
        "created_by" integer REFERENCES "users"("id") ON DELETE set null,
        "redeemed_by" integer REFERENCES "users"("id") ON DELETE set null,
        "redeemed_at" timestamp,
        "created_at" timestamp DEFAULT now() NOT NULL
      )
    `)
    await db.execute(sql`CREATE INDEX IF NOT EXISTS "ltd_codes_plan_id_idx" ON "ltd_codes" ("plan_id")`)
    await db.execute(sql`CREATE INDEX IF NOT EXISTS "ltd_codes_status_idx" ON "ltd_codes" ("status")`)
    await db.execute(sql`CREATE INDEX IF NOT EXISTS "ltd_codes_batch_id_idx" ON "ltd_codes" ("batch_id")`)
    await db.execute(sql`CREATE INDEX IF NOT EXISTS "ltd_codes_redeemed_by_idx" ON "ltd_codes" ("redeemed_by")`)
    await db.execute(sql`ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "ltd_plan_id" uuid`)
    await db.execute(sql`ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "ltd_code_id" uuid`)
    await db.execute(sql`ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "ltd_redeemed_at" timestamp`)
    await db.execute(sql`
      DO $$ BEGIN
        ALTER TABLE "users" ADD CONSTRAINT "users_ltd_plan_id_ltd_plans_id_fk"
          FOREIGN KEY ("ltd_plan_id") REFERENCES "public"."ltd_plans"("id") ON DELETE set null ON UPDATE no action;
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `)
    await db.execute(sql`
      DO $$ BEGIN
        ALTER TABLE "users" ADD CONSTRAINT "users_ltd_code_id_ltd_codes_id_fk"
          FOREIGN KEY ("ltd_code_id") REFERENCES "public"."ltd_codes"("id") ON DELETE set null ON UPDATE no action;
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `)
    await db.execute(sql`CREATE INDEX IF NOT EXISTS "users_ltd_plan_id_idx" ON "users" ("ltd_plan_id")`)

    const seeds = [
      {
        slug: "ltd-starter",
        name: "Starter",
        description:
          "Lifetime Starter: 3 active projects, 150 AI credits/month, multi-screen visual canvas, Light & Dark themes, live phone & QR preview, Code view, and local storage.",
        priceUsd: 129,
        entitlement: "starter",
        maxProjects: 3,
        maxScreens: 5,
        monthlyCredits: 150,
        features: STARTER_FEATURES,
        nativeFormats: [] as string[],
        sortOrder: 1,
      },
      {
        slug: "ltd-pro",
        name: "Pro",
        description:
          "Lifetime Pro: 10 active projects, 400 AI credits/month, everything in Starter plus Cloud Backend, custom domain publishing, Powers, full Code Export, and App Publish.",
        priceUsd: 249,
        entitlement: "pro",
        maxProjects: 10,
        maxScreens: 10,
        monthlyCredits: 400,
        features: PRO_FEATURES,
        nativeFormats: ["apk", "aab", "ipa"],
        sortOrder: 2,
      },
      {
        slug: "ltd-agency",
        name: "Agency",
        description:
          "Lifetime Agency: 25 active projects, 1,000 AI credits/month, optional BYOK, everything in Pro plus Ops tools, priority builds, and commercial/client rights.",
        priceUsd: 399,
        entitlement: "agency",
        maxProjects: 25,
        maxScreens: 10,
        monthlyCredits: 1000,
        features: AGENCY_FEATURES,
        nativeFormats: ["apk", "aab", "ipa"],
        sortOrder: 3,
      },
    ]

    for (const seed of seeds) {
      await db
        .insert(ltdPlans)
        .values({
          slug: seed.slug,
          name: seed.name,
          description: seed.description,
          priceUsd: seed.priceUsd,
          entitlement: seed.entitlement,
          maxProjects: seed.maxProjects,
          maxScreens: seed.maxScreens,
          monthlyCredits: seed.monthlyCredits,
          features: seed.features,
          nativeFormats: seed.nativeFormats,
          active: true,
          sortOrder: seed.sortOrder,
        })
        .onConflictDoNothing()
    }
  })().catch((error) => {
    ensuring = null
    throw error
  })
  return ensuring
}

export { STARTER_FEATURES, PRO_FEATURES, AGENCY_FEATURES }
