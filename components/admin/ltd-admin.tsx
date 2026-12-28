"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import * as React from "react"
import { DownloadIcon, Loader2Icon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  LTD_FEATURE_KEYS,
  LTD_FEATURE_LABELS,
  type LtdFeatures,
  type LtdSessionPlan,
} from "@/lib/ltd-types"
import { cn } from "@/lib/utils"

type PlanRow = LtdSessionPlan & {
  description: string
  active: boolean
  sortOrder: number
}

type UserRow = {
  id: number
  name: string | null
  email: string
  plan: string
  credits: number
  monthlyCredits: number
  ltdRedeemedAt: string | Date | null
  planName: string | null
  planSlug: string | null
  priceUsd: number | null
  maxProjects: number | null
  monthlyAllowance: number | null
  features: LtdFeatures | null
  code: string | null
  projectCount: number
}

type CodeRow = {
  id: string
  code: string
  status: "unused" | "redeemed" | "revoked"
  batchId: string | null
  note: string | null
  createdAt: string
  redeemedAt: string | null
  planId: string
  planName: string
  redeemedEmail: string | null
}

async function send(url: string, init?: RequestInit) {
  const res = await fetch(url, {
    ...init,
    headers: { "content-type": "application/json", ...(init?.headers ?? {}) },
  })
  const body = await res.json().catch(() => null)
  if (!res.ok) throw new Error(body?.error ?? "Request failed.")
  return body
}

const EMPTY_FEATURES: LtdFeatures = {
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

export function LtdAdmin({
  plans,
  users,
  codes,
}: {
  plans: PlanRow[]
  users: UserRow[]
  codes: CodeRow[]
}) {
  const [tab, setTab] = React.useState<"users" | "plans" | "codes">("users")

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {(
          [
            ["users", "LTD users"],
            ["plans", "LTD plans"],
            ["codes", "LTD codes"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={cn(
              "rounded-full px-3.5 py-2 text-sm font-medium",
              tab === id ? "bg-brand/10 text-brand-dark" : "text-muted-foreground hover:bg-muted"
            )}
          >
            {label}
          </button>
        ))}
      </div>
      {tab === "users" ? <UsersPanel users={users} plans={plans} /> : null}
      {tab === "plans" ? <PlansPanel plans={plans} /> : null}
      {tab === "codes" ? <CodesPanel plans={plans} codes={codes} /> : null}
    </div>
  )
}

function UsersPanel({ users, plans }: { users: UserRow[]; plans: PlanRow[] }) {
  const router = useRouter()
  const [busyId, setBusyId] = React.useState<number | null>(null)
  const [error, setError] = React.useState<string | null>(null)
  const [assignPlan, setAssignPlan] = React.useState<Record<number, string>>({})

  async function run(userId: number, body: Record<string, unknown>) {
    setBusyId(userId)
    setError(null)
    try {
      await send("/api/admin/ltd/users", { method: "POST", body: JSON.stringify({ userId, ...body }) })
      router.refresh()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Request failed.")
    } finally {
      setBusyId(null)
    }
  }

  if (users.length === 0) {
    return <p className="text-sm text-muted-foreground">No one has redeemed an LTD code yet.</p>
  }

  return (
    <div className="space-y-4">
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <div className="space-y-4">
        {users.map((user) => (
          <article key={user.id} className="rounded-2xl border border-border/70 bg-card p-4 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <Link href={`/admin/users/${user.id}`} className="font-medium hover:underline">
                  {user.name || user.email}
                </Link>
                <p className="text-xs text-muted-foreground">{user.email}</p>
              </div>
              <p className="text-sm font-medium">
                {user.planName ?? "LTD"} · ${user.priceUsd ?? 0} one-time
              </p>
            </div>
            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <dt className="text-muted-foreground">Code</dt>
                <dd className="font-mono text-xs">{user.code ?? "Assigned by admin"}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Redeemed</dt>
                <dd>{user.ltdRedeemedAt ? new Date(user.ltdRedeemedAt).toLocaleString() : "—"}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Credits</dt>
                <dd>
                  {user.credits + user.monthlyCredits} ({user.monthlyAllowance ?? 0}/mo)
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Projects</dt>
                <dd>
                  {user.projectCount} / {user.maxProjects ?? "—"}
                </dd>
              </div>
            </dl>
            {user.features ? (
              <p className="mt-3 text-xs text-muted-foreground">
                {LTD_FEATURE_KEYS.filter((key) => user.features?.[key])
                  .map((key) => LTD_FEATURE_LABELS[key])
                  .join(" · ")}
              </p>
            ) : null}
            <div className="mt-4 flex flex-wrap items-end gap-2">
              <div>
                <Label className="text-xs">Change plan</Label>
                <select
                  className="mt-1 h-9 rounded-lg border border-input bg-background px-2 text-sm"
                  value={assignPlan[user.id] ?? ""}
                  onChange={(event) => setAssignPlan((current) => ({ ...current, [user.id]: event.target.value }))}
                >
                  <option value="">Choose plan</option>
                  {plans.map((plan) => (
                    <option key={plan.id} value={plan.id}>
                      {plan.name}
                    </option>
                  ))}
                </select>
              </div>
              <Button
                type="button"
                variant="outline"
                className="rounded-full"
                disabled={!assignPlan[user.id] || busyId === user.id}
                onClick={() => run(user.id, { action: "assign", planId: assignPlan[user.id] })}
              >
                {busyId === user.id ? <Loader2Icon className="animate-spin" /> : null}
                Apply
              </Button>
              <Button
                type="button"
                variant="destructive"
                className="rounded-full"
                disabled={busyId === user.id}
                onClick={() => run(user.id, { action: "revoke" })}
              >
                Revoke LTD
              </Button>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}

function PlansPanel({ plans }: { plans: PlanRow[] }) {
  const router = useRouter()
  const [editing, setEditing] = React.useState<PlanRow | null>(null)
  const [creating, setCreating] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  async function remove(planId: string) {
    setError(null)
    try {
      await send(`/api/admin/ltd/plans/${planId}`, { method: "DELETE" })
      router.refresh()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Request failed.")
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button className="rounded-full" onClick={() => setCreating(true)}>
          Create plan
        </Button>
      </div>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      {creating || editing ? (
        <PlanForm
          plan={editing}
          onClose={() => {
            setCreating(false)
            setEditing(null)
          }}
        />
      ) : null}
      <div className="grid gap-4">
        {plans.map((plan) => (
          <article key={plan.id} className="rounded-2xl border border-border/70 bg-card p-4 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="font-semibold">
                  {plan.name}{" "}
                  <span className="text-sm font-normal text-muted-foreground">
                    ${plan.priceUsd} · {plan.active ? "Active" : "Hidden"}
                  </span>
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">{plan.description}</p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" className="rounded-full" onClick={() => setEditing(plan)}>
                  Manage
                </Button>
                <Button variant="destructive" className="rounded-full" onClick={() => remove(plan.id)}>
                  Delete
                </Button>
              </div>
            </div>
            <p className="mt-3 text-sm">
              {plan.maxProjects} projects · {plan.monthlyCredits.toLocaleString()} credits/month · {plan.maxScreens} screens
            </p>
            <p className="mt-2 text-xs text-muted-foreground">
              {LTD_FEATURE_KEYS.filter((key) => plan.features[key])
                .map((key) => LTD_FEATURE_LABELS[key])
                .join(" · ")}
            </p>
          </article>
        ))}
      </div>
    </div>
  )
}

function PlanForm({ plan, onClose }: { plan: PlanRow | null; onClose: () => void }) {
  const router = useRouter()
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [features, setFeatures] = React.useState<LtdFeatures>(plan?.features ?? EMPTY_FEATURES)

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const nativeFormats = ["apk", "aab", "ipa"].filter((format) => form.get(`format-${format}`) === "on")
    const payload = {
      name: String(form.get("name") ?? ""),
      slug: String(form.get("slug") ?? ""),
      description: String(form.get("description") ?? ""),
      priceUsd: Number(form.get("priceUsd")),
      entitlement: String(form.get("entitlement") ?? "starter"),
      maxProjects: Number(form.get("maxProjects")),
      maxScreens: Number(form.get("maxScreens")),
      monthlyCredits: Number(form.get("monthlyCredits")),
      sortOrder: Number(form.get("sortOrder") ?? 0),
      active: form.get("active") === "on",
      features,
      nativeFormats,
    }
    setBusy(true)
    setError(null)
    try {
      if (plan) await send(`/api/admin/ltd/plans/${plan.id}`, { method: "PATCH", body: JSON.stringify(payload) })
      else await send("/api/admin/ltd/plans", { method: "POST", body: JSON.stringify(payload) })
      onClose()
      router.refresh()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Request failed.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-2xl border border-border/70 bg-card p-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Name" name="name" defaultValue={plan?.name} required />
        <Field label="Slug" name="slug" defaultValue={plan?.slug} />
        <Field label="Price USD" name="priceUsd" type="number" defaultValue={plan?.priceUsd ?? 129} />
        <div>
          <Label>Maps to</Label>
          <select name="entitlement" defaultValue={plan?.entitlement ?? "starter"} className="mt-1 h-9 w-full rounded-lg border border-input bg-background px-2 text-sm">
            <option value="starter">Starter</option>
            <option value="pro">Pro</option>
            <option value="agency">Agency</option>
          </select>
        </div>
        <Field label="Max projects" name="maxProjects" type="number" defaultValue={plan?.maxProjects ?? 3} />
        <Field label="Max screens" name="maxScreens" type="number" defaultValue={plan?.maxScreens ?? 5} />
        <Field label="Monthly credits" name="monthlyCredits" type="number" defaultValue={plan?.monthlyCredits ?? 150} />
        <Field label="Sort order" name="sortOrder" type="number" defaultValue={plan?.sortOrder ?? 0} />
      </div>
      <div>
        <Label>Description</Label>
        <Textarea name="description" defaultValue={plan?.description} className="mt-1" />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="active" defaultChecked={plan?.active ?? true} />
        Active and redeemable
      </label>
      <div className="grid gap-2 sm:grid-cols-2">
        {LTD_FEATURE_KEYS.map((key) => (
          <label key={key} className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={features[key]}
              onChange={(event) => setFeatures((current) => ({ ...current, [key]: event.target.checked }))}
            />
            {LTD_FEATURE_LABELS[key]}
          </label>
        ))}
      </div>
      <div className="flex flex-wrap gap-3 text-sm">
        {(["apk", "aab", "ipa"] as const).map((format) => (
          <label key={format} className="flex items-center gap-2">
            <input type="checkbox" name={`format-${format}`} defaultChecked={plan?.nativeFormats.includes(format)} />
            {format.toUpperCase()}
          </label>
        ))}
      </div>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <div className="flex gap-2">
        <Button type="submit" className="rounded-full" disabled={busy}>
          {busy ? <Loader2Icon className="animate-spin" /> : null}
          {plan ? "Save plan" : "Create plan"}
        </Button>
        <Button type="button" variant="outline" className="rounded-full" onClick={onClose}>
          Cancel
        </Button>
      </div>
    </form>
  )
}

function Field({
  label,
  name,
  defaultValue,
  type = "text",
  required,
}: {
  label: string
  name: string
  defaultValue?: string | number
  type?: string
  required?: boolean
}) {
  return (
    <div>
      <Label>{label}</Label>
      <Input name={name} type={type} defaultValue={defaultValue} required={required} className="mt-1" />
    </div>
  )
}

function CodesPanel({ plans, codes }: { plans: PlanRow[]; codes: CodeRow[] }) {
  const router = useRouter()
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [created, setCreated] = React.useState<string[]>([])
  const [planId, setPlanId] = React.useState(plans[0]?.id ?? "")
  const [count, setCount] = React.useState("1")
  const [note, setNote] = React.useState("")
  const [filterPlan, setFilterPlan] = React.useState("")
  const [filterStatus, setFilterStatus] = React.useState("")

  async function generate(event: React.FormEvent) {
    event.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const result = await send("/api/admin/ltd/codes", {
        method: "POST",
        body: JSON.stringify({ planId, count: Number(count), note }),
      })
      setCreated(result.codes ?? [])
      router.refresh()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Request failed.")
    } finally {
      setBusy(false)
    }
  }

  async function act(codeId: string, action: "revoke" | "delete") {
    setError(null)
    try {
      if (action === "delete") await send(`/api/admin/ltd/codes/${codeId}`, { method: "DELETE" })
      else await send(`/api/admin/ltd/codes/${codeId}`, { method: "POST", body: JSON.stringify({ action: "revoke" }) })
      router.refresh()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Request failed.")
    }
  }

  const exportHref = `/api/admin/ltd/codes?export=1${filterPlan ? `&planId=${filterPlan}` : ""}${filterStatus ? `&status=${filterStatus}` : ""}`
  const visible = codes.filter((code) => (!filterPlan || code.planId === filterPlan) && (!filterStatus || code.status === filterStatus))

  return (
    <div className="space-y-6">
      <form onSubmit={generate} className="grid gap-3 rounded-2xl border border-border/70 bg-card p-4 sm:grid-cols-2">
        <div>
          <Label>Plan</Label>
          <select className="mt-1 h-9 w-full rounded-lg border border-input bg-background px-2 text-sm" value={planId} onChange={(event) => setPlanId(event.target.value)}>
            {plans.map((plan) => (
              <option key={plan.id} value={plan.id}>
                {plan.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <Label>How many codes</Label>
          <Input className="mt-1" type="number" min={1} max={500} value={count} onChange={(event) => setCount(event.target.value)} />
        </div>
        <div className="sm:col-span-2">
          <Label>Note</Label>
          <Input className="mt-1" value={note} onChange={(event) => setNote(event.target.value)} placeholder="AppSumo batch, support replacement…" />
        </div>
        <div className="sm:col-span-2 flex flex-wrap gap-2">
          <Button type="submit" className="rounded-full" disabled={busy || !planId}>
            {busy ? <Loader2Icon className="animate-spin" /> : null}
            {Number(count) > 1 ? "Bulk create codes" : "Generate code"}
          </Button>
          <Button type="button" variant="outline" className="rounded-full" nativeButton={false} render={<a href={exportHref} />}>
            <DownloadIcon />
            Export CSV
          </Button>
        </div>
      </form>
      {created.length > 0 ? (
        <div className="rounded-2xl border border-border/70 bg-muted/40 p-4">
          <p className="text-sm font-medium">New codes</p>
          <pre className="mt-2 overflow-x-auto text-xs">{created.join("\n")}</pre>
        </div>
      ) : null}
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <div className="flex flex-wrap gap-2">
        <select className="h-9 rounded-lg border border-input bg-background px-2 text-sm" value={filterPlan} onChange={(event) => setFilterPlan(event.target.value)}>
          <option value="">All plans</option>
          {plans.map((plan) => (
            <option key={plan.id} value={plan.id}>
              {plan.name}
            </option>
          ))}
        </select>
        <select className="h-9 rounded-lg border border-input bg-background px-2 text-sm" value={filterStatus} onChange={(event) => setFilterStatus(event.target.value)}>
          <option value="">All statuses</option>
          <option value="unused">Unused</option>
          <option value="redeemed">Redeemed</option>
          <option value="revoked">Revoked</option>
        </select>
      </div>
      <div className="overflow-x-auto rounded-xl border border-border/60">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="bg-muted/50 text-xs tracking-wide text-muted-foreground uppercase">
            <tr>
              <th className="px-3 py-2 font-medium">Code</th>
              <th className="px-3 py-2 font-medium">Plan</th>
              <th className="px-3 py-2 font-medium">Status</th>
              <th className="px-3 py-2 font-medium">Redeemed by</th>
              <th className="px-3 py-2 font-medium"> </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {visible.map((code) => (
              <tr key={code.id}>
                <td className="px-3 py-2.5 font-mono text-xs">{code.code}</td>
                <td className="px-3 py-2.5">{code.planName}</td>
                <td className="px-3 py-2.5 capitalize">{code.status}</td>
                <td className="px-3 py-2.5 text-muted-foreground">{code.redeemedEmail ?? "—"}</td>
                <td className="px-3 py-2.5">
                  {code.status !== "redeemed" ? (
                    <div className="flex gap-2">
                      {code.status === "unused" ? (
                        <button type="button" className="text-xs text-muted-foreground hover:underline" onClick={() => act(code.id, "revoke")}>
                          Revoke
                        </button>
                      ) : null}
                      <button type="button" className="text-xs text-destructive hover:underline" onClick={() => act(code.id, "delete")}>
                        Delete
                      </button>
                    </div>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
