"use client"

import Link from "next/link"
import * as React from "react"
import { CheckCircle2Icon, Loader2Icon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/lib/auth-client"
import { useSignInDialog } from "@/components/home/sign-in-dialog"
import { LTD_FEATURE_KEYS, LTD_FEATURE_LABELS, type LtdSessionPlan } from "@/lib/ltd-types"

export function RedeemForm({ plans }: { plans: LtdSessionPlan[] }) {
  const { user, isPending, refresh } = useAuth()
  const { openSignIn } = useSignInDialog()
  const [code, setCode] = React.useState("")
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [done, setDone] = React.useState<LtdSessionPlan | null>(null)

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (!user) {
      openSignIn("sign-in")
      return
    }
    setBusy(true)
    setError(null)
    try {
      const response = await fetch("/api/ltd/redeem", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ code }),
      })
      const body = await response.json().catch(() => null)
      if (!response.ok) throw new Error(body?.error ?? "We couldn't redeem that code.")
      setDone(body.plan)
      await refresh()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "We couldn't redeem that code.")
    } finally {
      setBusy(false)
    }
  }

  if (done) {
    return (
      <div className="rounded-[2rem] border border-border/60 bg-card/70 p-6 shadow-[0_8px_32px_-12px_rgba(76,29,149,0.15)]">
        <div className="flex items-center gap-2 text-emerald-600">
          <CheckCircle2Icon className="size-5" />
          <p className="font-semibold">You now have {done.name} LTD</p>
        </div>
        <p className="mt-3 text-sm text-muted-foreground">
          {done.maxProjects} projects, {done.monthlyCredits.toLocaleString()} AI credits each month, and the features below are on this account.
        </p>
        <ul className="mt-4 grid gap-1 text-sm sm:grid-cols-2">
          {LTD_FEATURE_KEYS.filter((key) => done.features[key]).map((key) => (
            <li key={key}>{LTD_FEATURE_LABELS[key]}</li>
          ))}
        </ul>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button className="rounded-full" nativeButton={false} render={<Link href="/#projects" />}>
            Open projects
          </Button>
          <Button variant="outline" className="rounded-full" nativeButton={false} render={<Link href="/billing" />}>
            Usage & billing
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <form onSubmit={onSubmit} className="rounded-[2rem] border border-border/60 bg-card/70 p-6 shadow-[0_8px_32px_-12px_rgba(76,29,149,0.15)]">
        <Label htmlFor="ltd-code">Redemption code</Label>
        <Input
          id="ltd-code"
          value={code}
          onChange={(event) => setCode(event.target.value.toUpperCase())}
          placeholder="BD-XXXX-XXXX-XXXX"
          className="mt-2 font-mono"
          autoComplete="off"
        />
        {user?.ltd ? (
          <p className="mt-3 text-sm text-muted-foreground">
            You are on {user.ltd.name} LTD. A higher-tier code upgrades this account.
          </p>
        ) : null}
        {error ? <p className="mt-3 text-sm text-destructive">{error}</p> : null}
        <Button type="submit" className="mt-5 h-11 rounded-full px-5" disabled={busy || isPending}>
          {busy ? <Loader2Icon className="animate-spin" /> : null}
          {user ? "Redeem code" : "Sign in to redeem"}
        </Button>
      </form>

      <div className="grid gap-4 lg:grid-cols-3">
        {plans.map((plan) => (
          <article key={plan.id} className="rounded-[2rem] border border-border/60 bg-card/70 p-5">
            <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">Tier</p>
            <h2 className="mt-1 text-xl font-semibold">{plan.name}</h2>
            <p className="mt-1 text-sm text-muted-foreground">${plan.priceUsd} one-time</p>
            <p className="mt-3 text-sm">
              {plan.maxProjects} projects · {plan.monthlyCredits.toLocaleString()} credits/month
            </p>
            <ul className="mt-3 space-y-1 text-sm text-muted-foreground">
              {LTD_FEATURE_KEYS.filter((key) => plan.features[key]).map((key) => (
                <li key={key}>{LTD_FEATURE_LABELS[key]}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </div>
  )
}
