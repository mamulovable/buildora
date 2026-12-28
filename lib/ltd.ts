import { randomBytes, randomUUID } from "node:crypto"
import { NextResponse } from "next/server"
import { and, asc, count, desc, eq, ilike, inArray, or, sql } from "drizzle-orm"

import {
  adminAuditLog,
  creditTransactions,
  db,
  ltdCodes,
  ltdPlans,
  projects,
  users,
  type LtdFeatures,
  type LtdPlan,
  type User,
} from "@/db"
import { grantPeriodCredits } from "@/lib/billing/credits"
import { ensureLtdSchema } from "@/lib/ltd-schema"
import {
  PLANS,
  hasNativePublish,
  isPaidPlan,
  monthlyCreditsFor,
  type PlanId,
  type UpgradeReason,
} from "@/lib/plans"
import type { AppBuildFormat } from "@/lib/publish-protocol"
import {
  LTD_ENTITLEMENTS,
  LTD_FEATURE_KEYS,
  type LtdEntitlement,
  type LtdFeature,
  type LtdSessionPlan,
} from "@/lib/ltd-types"
import type { SessionUser } from "@/lib/session"

export {
  LTD_ENTITLEMENTS,
  LTD_FEATURE_KEYS,
  LTD_FEATURE_LABELS,
  type LtdEntitlement,
  type LtdFeature,
  type LtdSessionPlan,
} from "@/lib/ltd-types"

export class LtdError extends Error {
  constructor(
    message: string,
    readonly status = 400
  ) {
    super(message)
  }
}

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
const FEATURE_REASON: Partial<Record<LtdFeature, UpgradeReason>> = {
  codeExport: "export",
  githubPush: "github",
  cloudBackend: "backend",
  powers: "powers",
  ops: "ops",
  appPublish: "native-publish",
}

export function emptyFeatures(): LtdFeatures {
  return {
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
}

export function normalizeFeatures(input: unknown): LtdFeatures {
  const base = emptyFeatures()
  if (!input || typeof input !== "object") return base
  const raw = input as Record<string, unknown>
  for (const key of LTD_FEATURE_KEYS) {
    if (typeof raw[key] === "boolean") base[key] = raw[key]
  }
  return base
}

export function isLtdEntitlement(value: unknown): value is LtdEntitlement {
  return typeof value === "string" && (LTD_ENTITLEMENTS as readonly string[]).includes(value)
}

export function entitlementPlan(value: string): LtdEntitlement {
  return isLtdEntitlement(value) ? value : "starter"
}

function asNativeFormats(value: unknown): AppBuildFormat[] {
  if (!Array.isArray(value)) return []
  return value.filter((item): item is AppBuildFormat => item === "apk" || item === "aab" || item === "ipa")
}

export function toSessionLtdPlan(plan: LtdPlan): LtdSessionPlan {
  return {
    id: plan.id,
    slug: plan.slug,
    name: plan.name,
    priceUsd: plan.priceUsd,
    entitlement: entitlementPlan(plan.entitlement),
    maxProjects: plan.maxProjects,
    maxScreens: plan.maxScreens,
    monthlyCredits: plan.monthlyCredits,
    features: normalizeFeatures(plan.features),
    nativeFormats: asNativeFormats(plan.nativeFormats),
  }
}

export function subscriptionFeatures(plan: PlanId): LtdFeatures {
  const paid = isPaidPlan(plan)
  return {
    canvas: true,
    themes: true,
    preview: true,
    codeView: true,
    localStorage: true,
    cloudBackend: true,
    customDomain: plan === "pro" || plan === "agency" || plan === "builder",
    powers: true,
    codeExport: true,
    githubPush: true,
    appPublish: hasNativePublish(plan),
    ops: paid,
    priorityBuilds: plan === "agency",
    byok: plan === "agency",
    commercialRights: plan === "agency",
  }
}

export function featuresFor(user: Pick<SessionUser, "plan" | "ltd">): LtdFeatures {
  return user.ltd ? user.ltd.features : subscriptionFeatures(user.plan)
}

export function hasFeature(user: Pick<SessionUser, "plan" | "ltd">, feature: LtdFeature) {
  return featuresFor(user)[feature]
}

export function monthlyCreditsForUser(user: Pick<SessionUser, "plan" | "ltd">) {
  return user.ltd ? user.ltd.monthlyCredits : monthlyCreditsFor(user.plan)
}

export function maxProjectsForUser(user: Pick<SessionUser, "plan" | "ltd">) {
  return user.ltd ? user.ltd.maxProjects : PLANS[user.plan].maxProjects
}

export function maxScreensForUser(user: Pick<SessionUser, "plan" | "ltd">) {
  return user.ltd ? user.ltd.maxScreens : PLANS[user.plan].maxScreens
}

export function planDisplayName(user: Pick<SessionUser, "plan" | "ltd">) {
  return user.ltd ? `${user.ltd.name} LTD` : PLANS[user.plan].name
}

export function canPublishFormatFor(user: Pick<SessionUser, "plan" | "ltd">, format: AppBuildFormat) {
  if (user.ltd) return user.ltd.features.appPublish && user.ltd.nativeFormats.includes(format)
  return PLANS[user.plan].nativeFormats.includes(format)
}

export function canUseOps(user: Pick<SessionUser, "plan" | "ltd">) {
  return user.ltd ? user.ltd.features.ops : isPaidPlan(user.plan)
}

export function featureDeniedResponse(user: Pick<SessionUser, "plan" | "ltd">, feature: LtdFeature, message: string) {
  const reason = FEATURE_REASON[feature] ?? "credits"
  return NextResponse.json({ error: message, code: reason }, { status: 403 })
}

export async function requireFeature(
  user: SessionUser,
  feature: LtdFeature,
  message: string
): Promise<NextResponse | null> {
  if (hasFeature(user, feature)) return null
  return featureDeniedResponse(user, feature, message)
}

export async function loadLtdPlan(planId: string | null | undefined) {
  if (!planId) return null
  await ensureLtdSchema()
  const [plan] = await db.select().from(ltdPlans).where(eq(ltdPlans.id, planId))
  return plan ?? null
}

export async function loadLtdPlanForUser(user: Pick<User, "ltdPlanId">) {
  const plan = await loadLtdPlan(user.ltdPlanId)
  return plan ? toSessionLtdPlan(plan) : null
}

export function normalizeLtdCode(value: string) {
  return value.trim().toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/^BD/, "")
}

export function formatLtdCode(raw: string) {
  const compact = raw.replace(/[^A-Z0-9]/g, "")
  const body = compact.startsWith("BD") ? compact.slice(2) : compact
  const parts = body.match(/.{1,4}/g) ?? []
  return `BD-${parts.join("-")}`
}

function randomCodeBody() {
  const bytes = randomBytes(12)
  let out = ""
  for (const byte of bytes) out += CODE_ALPHABET[byte % CODE_ALPHABET.length]
  return out
}

export function generateLtdCode() {
  return formatLtdCode(randomCodeBody())
}

function slugify(name: string) {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48)
  return slug || `ltd-${randomUUID().slice(0, 8)}`
}

async function writeAudit(
  adminId: number,
  detail: Record<string, unknown>,
  targetUserId?: number | null
) {
  await db.insert(adminAuditLog).values({
    adminUserId: adminId,
    action: "ltd",
    targetUserId: targetUserId ?? null,
    detail,
  })
}

export async function listLtdPlans() {
  await ensureLtdSchema()
  return db.select().from(ltdPlans).orderBy(asc(ltdPlans.sortOrder), asc(ltdPlans.createdAt))
}

export async function getLtdOverview() {
  await ensureLtdSchema()
  const [planCount] = await db.select({ n: count() }).from(ltdPlans)
  const [userCount] = await db.select({ n: count() }).from(users).where(sql`${users.ltdPlanId} is not null`)
  const codeRows = await db
    .select({ status: ltdCodes.status, n: count() })
    .from(ltdCodes)
    .groupBy(ltdCodes.status)
  const codes = { unused: 0, redeemed: 0, revoked: 0, total: 0 }
  for (const row of codeRows) {
    codes[row.status] = row.n
    codes.total += row.n
  }
  return { plans: planCount?.n ?? 0, users: userCount?.n ?? 0, codes }
}

export async function listLtdUsers(query?: string | null) {
  await ensureLtdSchema()
  const q = query?.trim()
  const filter = q
    ? and(
        sql`${users.ltdPlanId} is not null`,
        or(ilike(users.email, `%${q}%`), ilike(users.name, `%${q}%`))
      )
    : sql`${users.ltdPlanId} is not null`

  const rows = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      plan: users.plan,
      credits: users.credits,
      monthlyCredits: users.monthlyCredits,
      ltdPlanId: users.ltdPlanId,
      ltdCodeId: users.ltdCodeId,
      ltdRedeemedAt: users.ltdRedeemedAt,
      createdAt: users.createdAt,
      planName: ltdPlans.name,
      planSlug: ltdPlans.slug,
      priceUsd: ltdPlans.priceUsd,
      maxProjects: ltdPlans.maxProjects,
      monthlyAllowance: ltdPlans.monthlyCredits,
      features: ltdPlans.features,
      code: ltdCodes.code,
      codeStatus: ltdCodes.status,
    })
    .from(users)
    .leftJoin(ltdPlans, eq(ltdPlans.id, users.ltdPlanId))
    .leftJoin(ltdCodes, eq(ltdCodes.id, users.ltdCodeId))
    .where(filter)
    .orderBy(desc(users.ltdRedeemedAt), desc(users.createdAt))
    .limit(200)

  const ids = rows.map((row) => row.id)
  const projectCounts =
    ids.length === 0
      ? []
      : await db
          .select({ userId: projects.userId, n: count() })
          .from(projects)
          .where(inArray(projects.userId, ids))
          .groupBy(projects.userId)
  const countByUser = new Map(projectCounts.map((row) => [row.userId, row.n]))
  return rows.map((row) => ({ ...row, projectCount: countByUser.get(row.id) ?? 0 }))
}

export async function getLtdUserDetail(userId: number) {
  await ensureLtdSchema()
  const [row] = await db
    .select({
      user: users,
      plan: ltdPlans,
      code: ltdCodes,
    })
    .from(users)
    .leftJoin(ltdPlans, eq(ltdPlans.id, users.ltdPlanId))
    .leftJoin(ltdCodes, eq(ltdCodes.id, users.ltdCodeId))
    .where(eq(users.id, userId))
  if (!row?.user.ltdPlanId) return null

  const owned = await db
    .select({
      id: projects.id,
      title: projects.title,
      status: projects.status,
      platform: projects.platform,
      updatedAt: projects.updatedAt,
    })
    .from(projects)
    .where(eq(projects.userId, userId))
    .orderBy(desc(projects.updatedAt))

  const ledger = await db
    .select()
    .from(creditTransactions)
    .where(eq(creditTransactions.userId, userId))
    .orderBy(desc(creditTransactions.createdAt))
    .limit(40)

  return { ...row, projects: owned, ledger }
}

type PlanInput = {
  name?: unknown
  slug?: unknown
  description?: unknown
  priceUsd?: unknown
  entitlement?: unknown
  maxProjects?: unknown
  maxScreens?: unknown
  monthlyCredits?: unknown
  features?: unknown
  nativeFormats?: unknown
  active?: unknown
  sortOrder?: unknown
}

function parsePlanInput(input: PlanInput, { partial }: { partial: boolean }) {
  const name = typeof input.name === "string" ? input.name.trim() : ""
  if (!partial && !name) throw new LtdError("Enter a plan name.")
  const entitlement = input.entitlement === undefined && partial ? undefined : entitlementPlan(String(input.entitlement ?? "starter"))
  const priceUsd = input.priceUsd === undefined && partial ? undefined : Number(input.priceUsd)
  const maxProjects = input.maxProjects === undefined && partial ? undefined : Number(input.maxProjects)
  const maxScreens = input.maxScreens === undefined && partial ? undefined : Number(input.maxScreens)
  const monthlyCredits = input.monthlyCredits === undefined && partial ? undefined : Number(input.monthlyCredits)
  if (priceUsd !== undefined && (!Number.isInteger(priceUsd) || priceUsd < 0)) throw new LtdError("Price must be a whole dollar amount.")
  if (maxProjects !== undefined && (!Number.isInteger(maxProjects) || maxProjects < 1)) throw new LtdError("Max projects must be at least 1.")
  if (maxScreens !== undefined && (!Number.isInteger(maxScreens) || maxScreens < 1)) throw new LtdError("Max screens must be at least 1.")
  if (monthlyCredits !== undefined && (!Number.isInteger(monthlyCredits) || monthlyCredits < 0)) {
    throw new LtdError("Monthly credits must be zero or more.")
  }
  const slug =
    typeof input.slug === "string" && input.slug.trim()
      ? slugify(input.slug)
      : name
        ? slugify(name.startsWith("ltd-") ? name : `ltd-${name}`)
        : undefined
  return {
    name: name || undefined,
    slug,
    description: typeof input.description === "string" ? input.description.trim() : partial ? undefined : "",
    priceUsd,
    entitlement,
    maxProjects,
    maxScreens,
    monthlyCredits,
    features: input.features === undefined && partial ? undefined : normalizeFeatures(input.features),
    nativeFormats: input.nativeFormats === undefined && partial ? undefined : asNativeFormats(input.nativeFormats),
    active: typeof input.active === "boolean" ? input.active : partial ? undefined : true,
    sortOrder: input.sortOrder === undefined ? (partial ? undefined : 0) : Number(input.sortOrder) || 0,
  }
}

export async function createLtdPlan(adminId: number, input: PlanInput) {
  await ensureLtdSchema()
  const parsed = parsePlanInput(input, { partial: false })
  const [created] = await db
    .insert(ltdPlans)
    .values({
      slug: parsed.slug!,
      name: parsed.name!,
      description: parsed.description ?? "",
      priceUsd: parsed.priceUsd ?? 0,
      entitlement: parsed.entitlement ?? "starter",
      maxProjects: parsed.maxProjects ?? 3,
      maxScreens: parsed.maxScreens ?? 5,
      monthlyCredits: parsed.monthlyCredits ?? 0,
      features: parsed.features ?? emptyFeatures(),
      nativeFormats: parsed.nativeFormats ?? [],
      active: parsed.active ?? true,
      sortOrder: parsed.sortOrder ?? 0,
    })
    .returning()
  await writeAudit(adminId, { op: "create-plan", planId: created.id, slug: created.slug, name: created.name })
  return created
}

export async function updateLtdPlan(adminId: number, planId: string, input: PlanInput) {
  await ensureLtdSchema()
  const [existing] = await db.select().from(ltdPlans).where(eq(ltdPlans.id, planId))
  if (!existing) throw new LtdError("Plan not found.", 404)
  const parsed = parsePlanInput(input, { partial: true })
  const [updated] = await db
    .update(ltdPlans)
    .set({
      ...(parsed.name ? { name: parsed.name } : {}),
      ...(parsed.slug ? { slug: parsed.slug } : {}),
      ...(parsed.description !== undefined ? { description: parsed.description } : {}),
      ...(parsed.priceUsd !== undefined ? { priceUsd: parsed.priceUsd } : {}),
      ...(parsed.entitlement ? { entitlement: parsed.entitlement } : {}),
      ...(parsed.maxProjects !== undefined ? { maxProjects: parsed.maxProjects } : {}),
      ...(parsed.maxScreens !== undefined ? { maxScreens: parsed.maxScreens } : {}),
      ...(parsed.monthlyCredits !== undefined ? { monthlyCredits: parsed.monthlyCredits } : {}),
      ...(parsed.features ? { features: parsed.features } : {}),
      ...(parsed.nativeFormats ? { nativeFormats: parsed.nativeFormats } : {}),
      ...(parsed.active !== undefined ? { active: parsed.active } : {}),
      ...(parsed.sortOrder !== undefined ? { sortOrder: parsed.sortOrder } : {}),
    })
    .where(eq(ltdPlans.id, planId))
    .returning()
  await writeAudit(adminId, { op: "update-plan", planId, slug: updated.slug })
  return updated
}

export async function deleteLtdPlan(adminId: number, planId: string) {
  await ensureLtdSchema()
  const [existing] = await db.select().from(ltdPlans).where(eq(ltdPlans.id, planId))
  if (!existing) throw new LtdError("Plan not found.", 404)
  const [used] = await db.select({ n: count() }).from(users).where(eq(users.ltdPlanId, planId))
  if ((used?.n ?? 0) > 0) throw new LtdError("Move or revoke LTD users on this plan before deleting it.", 409)
  const [redeemed] = await db
    .select({ n: count() })
    .from(ltdCodes)
    .where(and(eq(ltdCodes.planId, planId), eq(ltdCodes.status, "redeemed")))
  if ((redeemed?.n ?? 0) > 0) throw new LtdError("This plan still has redeemed codes. Revoke those users first.", 409)
  await db.delete(ltdCodes).where(eq(ltdCodes.planId, planId))
  await db.delete(ltdPlans).where(eq(ltdPlans.id, planId))
  await writeAudit(adminId, { op: "delete-plan", planId, slug: existing.slug, name: existing.name })
  return { ok: true as const }
}

export async function listLtdCodes(filters: { planId?: string | null; status?: string | null; q?: string | null }) {
  await ensureLtdSchema()
  const clauses = []
  if (filters.planId) clauses.push(eq(ltdCodes.planId, filters.planId))
  if (filters.status === "unused" || filters.status === "redeemed" || filters.status === "revoked") {
    clauses.push(eq(ltdCodes.status, filters.status))
  }
  if (filters.q?.trim()) clauses.push(ilike(ltdCodes.code, `%${filters.q.trim().toUpperCase()}%`))

  return db
    .select({
      id: ltdCodes.id,
      code: ltdCodes.code,
      status: ltdCodes.status,
      batchId: ltdCodes.batchId,
      note: ltdCodes.note,
      createdAt: ltdCodes.createdAt,
      redeemedAt: ltdCodes.redeemedAt,
      planId: ltdPlans.id,
      planName: ltdPlans.name,
      redeemedEmail: users.email,
      redeemedName: users.name,
      redeemedBy: ltdCodes.redeemedBy,
    })
    .from(ltdCodes)
    .innerJoin(ltdPlans, eq(ltdPlans.id, ltdCodes.planId))
    .leftJoin(users, eq(users.id, ltdCodes.redeemedBy))
    .where(clauses.length ? and(...clauses) : undefined)
    .orderBy(desc(ltdCodes.createdAt))
    .limit(500)
}

export async function createLtdCodes(
  adminId: number,
  input: { planId?: unknown; count?: unknown; note?: unknown }
) {
  await ensureLtdSchema()
  const planId = typeof input.planId === "string" ? input.planId : ""
  const amount = Number(input.count ?? 1)
  if (!planId) throw new LtdError("Choose a plan.")
  if (!Number.isInteger(amount) || amount < 1 || amount > 500) throw new LtdError("Create between 1 and 500 codes at a time.")
  const [plan] = await db.select().from(ltdPlans).where(eq(ltdPlans.id, planId))
  if (!plan) throw new LtdError("Plan not found.", 404)
  if (!plan.active) throw new LtdError("Turn this plan on before generating codes.")

  const batchId = randomUUID()
  const note = typeof input.note === "string" ? input.note.trim().slice(0, 300) : ""
  const created: string[] = []

  for (let i = 0; i < amount; i++) {
    let inserted = false
    for (let attempt = 0; attempt < 8 && !inserted; attempt++) {
      const code = generateLtdCode()
      try {
        await db.insert(ltdCodes).values({
          code,
          planId,
          batchId,
          note: note || null,
          createdBy: adminId,
        })
        created.push(code)
        inserted = true
      } catch (cause) {
        const codeName = (cause as { code?: string; cause?: { code?: string } }).code
          ?? (cause as { cause?: { code?: string } }).cause?.code
        if (codeName !== "23505") throw cause
      }
    }
    if (!inserted) throw new LtdError("Couldn't generate a unique code. Try again.", 500)
  }

  await writeAudit(adminId, { op: "create-codes", planId, batchId, count: created.length, plan: plan.slug })
  return { batchId, codes: created, plan }
}

export async function exportLtdCodes(filters: { planId?: string | null; status?: string | null; batchId?: string | null }) {
  await ensureLtdSchema()
  const clauses = []
  if (filters.planId) clauses.push(eq(ltdCodes.planId, filters.planId))
  if (filters.batchId) clauses.push(eq(ltdCodes.batchId, filters.batchId))
  if (filters.status === "unused" || filters.status === "redeemed" || filters.status === "revoked") {
    clauses.push(eq(ltdCodes.status, filters.status))
  }
  const rows = await db
    .select({
      code: ltdCodes.code,
      status: ltdCodes.status,
      plan: ltdPlans.name,
      slug: ltdPlans.slug,
      note: ltdCodes.note,
      createdAt: ltdCodes.createdAt,
      redeemedAt: ltdCodes.redeemedAt,
      email: users.email,
    })
    .from(ltdCodes)
    .innerJoin(ltdPlans, eq(ltdPlans.id, ltdCodes.planId))
    .leftJoin(users, eq(users.id, ltdCodes.redeemedBy))
    .where(clauses.length ? and(...clauses) : undefined)
    .orderBy(asc(ltdPlans.sortOrder), asc(ltdCodes.createdAt))

  const header = "code,plan,slug,status,note,created_at,redeemed_at,redeemed_email"
  const lines = rows.map((row) =>
    [row.code, row.plan, row.slug, row.status, row.note ?? "", row.createdAt.toISOString(), row.redeemedAt?.toISOString() ?? "", row.email ?? ""]
      .map((value) => `"${String(value).replaceAll('"', '""')}"`)
      .join(",")
  )
  return { csv: [header, ...lines].join("\n"), count: rows.length }
}

export async function revokeLtdCode(adminId: number, codeId: string) {
  await ensureLtdSchema()
  const [row] = await db.select().from(ltdCodes).where(eq(ltdCodes.id, codeId))
  if (!row) throw new LtdError("Code not found.", 404)
  if (row.status === "redeemed") throw new LtdError("Revoke the LTD user instead of a redeemed code.", 409)
  await db.update(ltdCodes).set({ status: "revoked" }).where(eq(ltdCodes.id, codeId))
  await writeAudit(adminId, { op: "revoke-code", codeId, code: row.code })
  return { ok: true as const }
}

export async function deleteLtdCode(adminId: number, codeId: string) {
  await ensureLtdSchema()
  const [row] = await db.select().from(ltdCodes).where(eq(ltdCodes.id, codeId))
  if (!row) throw new LtdError("Code not found.", 404)
  if (row.status === "redeemed") throw new LtdError("Redeemed codes stay on the ledger. Revoke the user instead.", 409)
  await db.delete(ltdCodes).where(eq(ltdCodes.id, codeId))
  await writeAudit(adminId, { op: "delete-code", codeId, code: row.code })
  return { ok: true as const }
}

async function applyLtdPlanToUser(userId: number, plan: LtdPlan, codeId: string | null) {
  const entitlement = entitlementPlan(plan.entitlement)
  await db
    .update(users)
    .set({
      plan: entitlement,
      ltdPlanId: plan.id,
      ltdCodeId: codeId,
      ltdRedeemedAt: new Date(),
      currentPeriodEnd: null,
      cancelAtPeriodEnd: false,
    })
    .where(eq(users.id, userId))
  await grantPeriodCredits(userId, plan.monthlyCredits, `ltd:${userId}:${plan.id}:${codeId ?? "admin"}`, "ltd")
}

export async function redeemLtdCode(userId: number, rawCode: string) {
  await ensureLtdSchema()
  const formatted = formatLtdCode(normalizeLtdCode(rawCode) ? `BD${normalizeLtdCode(rawCode)}` : rawCode)
  if (!/^BD-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(formatted)) {
    throw new LtdError("Enter a code like BD-XXXX-XXXX-XXXX.")
  }

  return db.transaction(async (tx) => {
    const [code] = await tx.select().from(ltdCodes).where(eq(ltdCodes.code, formatted)).for("update")
    if (!code) throw new LtdError("That code wasn't found.", 404)
    if (code.status === "revoked") throw new LtdError("That code is no longer valid.")
    if (code.status === "redeemed") {
      if (code.redeemedBy === userId) throw new LtdError("You already redeemed this code.")
      throw new LtdError("That code has already been used.")
    }

    const [plan] = await tx.select().from(ltdPlans).where(eq(ltdPlans.id, code.planId))
    if (!plan || !plan.active) throw new LtdError("This plan is no longer available.")

    const [user] = await tx.select().from(users).where(eq(users.id, userId)).for("update")
    if (!user) throw new LtdError("Please sign in to continue.", 401)

    if (user.ltdPlanId) {
      const [current] = await tx.select().from(ltdPlans).where(eq(ltdPlans.id, user.ltdPlanId))
      if (current && current.id === plan.id) throw new LtdError("You're already on this lifetime plan.")
      if (current && current.sortOrder > plan.sortOrder) {
        throw new LtdError(`You're already on ${current.name} LTD, which is a higher plan.`)
      }
    }

    await tx
      .update(ltdCodes)
      .set({ status: "redeemed", redeemedBy: userId, redeemedAt: new Date() })
      .where(eq(ltdCodes.id, code.id))

    const entitlement = entitlementPlan(plan.entitlement)
    await tx
      .update(users)
      .set({
        plan: entitlement,
        ltdPlanId: plan.id,
        ltdCodeId: code.id,
        ltdRedeemedAt: new Date(),
        currentPeriodEnd: null,
        cancelAtPeriodEnd: false,
      })
      .where(eq(users.id, userId))

    return { plan: toSessionLtdPlan(plan), code: formatted }
  }).then(async (result) => {
    await grantPeriodCredits(userId, result.plan.monthlyCredits, `ltd:${userId}:${result.plan.id}:${result.code}`, "ltd")
    return result
  })
}

export async function assignLtdPlan(adminId: number, userId: number, planId: string) {
  await ensureLtdSchema()
  const [plan] = await db.select().from(ltdPlans).where(eq(ltdPlans.id, planId))
  if (!plan) throw new LtdError("Plan not found.", 404)
  const [user] = await db.select().from(users).where(eq(users.id, userId))
  if (!user) throw new LtdError("User not found.", 404)
  await applyLtdPlanToUser(userId, plan, user.ltdCodeId)
  await writeAudit(adminId, { op: "assign-plan", planId, userId, slug: plan.slug }, userId)
  return { ok: true as const, plan: toSessionLtdPlan(plan) }
}

export async function revokeLtdUser(adminId: number, userId: number) {
  await ensureLtdSchema()
  const [user] = await db.select().from(users).where(eq(users.id, userId)).for("update")
  if (!user) throw new LtdError("User not found.", 404)
  if (!user.ltdPlanId) throw new LtdError("This person is not on an LTD plan.")

  const keepPaid = Boolean(user.stripeSubscriptionId?.startsWith("sub_"))
  await db
    .update(users)
    .set({
      ltdPlanId: null,
      ltdCodeId: null,
      ltdRedeemedAt: null,
      plan: keepPaid ? user.plan : "free",
      monthlyCredits: keepPaid ? user.monthlyCredits : 0,
    })
    .where(eq(users.id, userId))

  if (user.ltdCodeId) {
    await db.update(ltdCodes).set({ status: "revoked" }).where(eq(ltdCodes.id, user.ltdCodeId))
  }
  await writeAudit(adminId, { op: "revoke-user", userId, previousPlanId: user.ltdPlanId }, userId)
  return { ok: true as const }
}

export async function ltdLimitsForUserId(userId: number) {
  await ensureLtdSchema()
  const [user] = await db
    .select({ plan: users.plan, ltdPlanId: users.ltdPlanId })
    .from(users)
    .where(eq(users.id, userId))
  if (!user) return null
  const ltd = await loadLtdPlanForUser(user)
  return {
    plan: user.plan,
    ltd,
    maxProjects: ltd ? ltd.maxProjects : PLANS[user.plan].maxProjects,
    maxScreens: ltd ? ltd.maxScreens : PLANS[user.plan].maxScreens,
    monthlyCredits: ltd ? ltd.monthlyCredits : monthlyCreditsFor(user.plan),
  }
}
