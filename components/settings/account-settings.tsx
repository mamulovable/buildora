"use client"

import Link from "next/link"
import * as React from "react"
import { Loader2Icon } from "lucide-react"

import { useAuth } from "@/lib/auth-client"
import { PASSWORD_MIN } from "@/lib/auth-validation"
import { PLANS, isPaidPlan, planPriceLabel } from "@/lib/plans"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { useSignInDialog } from "@/components/home/sign-in-dialog"

export function AccountSettings() {
  const { user, isPending } = useAuth()
  const { openSignIn } = useSignInDialog()

  if (isPending) return <Skeleton aria-busy="true" className="h-64 rounded-[2rem]" />
  if (!user) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-[2rem] border border-border/60 bg-muted/40 px-6 py-14 text-center">
        <p className="text-sm text-muted-foreground">Sign in to manage your account.</p>
        <Button className="h-10 rounded-full px-5" onClick={() => openSignIn("sign-in")}>
          Sign in
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <section className="rounded-[2rem] border border-border/60 bg-card/70 p-6 shadow-[0_8px_32px_-12px_rgba(76,29,149,0.15)]">
        <h2 className="text-lg font-semibold tracking-tight">Account</h2>
        <dl className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-xs text-muted-foreground">Name</dt>
            <dd className="mt-1 text-sm font-medium">{user.name}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Email</dt>
            <dd className="mt-1 text-sm font-medium break-all">{user.email}</dd>
          </div>
        </dl>
      </section>

      <section className="rounded-[2rem] border border-border/60 bg-card/70 p-6 shadow-[0_8px_32px_-12px_rgba(76,29,149,0.15)]">
        <h2 className="text-lg font-semibold tracking-tight">Plan and billing</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          You&apos;re on {user.ltd ? `${user.ltd.name} LTD` : PLANS[user.plan].name}
          {user.ltd
            ? ` ($${user.ltd.priceUsd} one-time)`
            : isPaidPlan(user.plan) && user.plan !== "builder"
              ? ` (${planPriceLabel(user.plan)}/mo)`
              : ""}
          .{" "}
          {user.credits.toLocaleString()} credits remaining.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Button className="h-10 rounded-full px-4" render={<Link href="/billing" />} nativeButton={false}>
            Usage & billing
          </Button>
          <Button variant="outline" className="h-10 rounded-full px-4" render={<Link href="/pricing" />} nativeButton={false}>
            {isPaidPlan(user.plan) ? "Manage plan" : "Upgrade plan"}
          </Button>
          <Button variant="outline" className="h-10 rounded-full px-4" render={<Link href="/redeem" />} nativeButton={false}>
            Redeem LTD code
          </Button>
        </div>
      </section>

      <PasswordForm />
      <SignOutCard />
    </div>
  )
}

function PasswordForm() {
  const [pending, setPending] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [done, setDone] = React.useState(false)

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    const form = new FormData(event.currentTarget)
    const currentPassword = String(form.get("currentPassword") ?? "")
    const newPassword = String(form.get("newPassword") ?? "")
    setPending(true)
    setError(null)
    setDone(false)
    const response = await fetch("/api/auth/change-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword, newPassword }),
    }).catch(() => null)
    const body = await response?.json().catch(() => null)
    setPending(false)
    if (response?.ok) {
      event.currentTarget.reset()
      setDone(true)
      return
    }
    setError(body?.error ?? "Couldn't update your password. If you signed in with Google or GitHub, use that provider instead.")
  }

  return (
    <section className="rounded-[2rem] border border-border/60 bg-card/70 p-6 shadow-[0_8px_32px_-12px_rgba(76,29,149,0.15)]">
      <h2 className="text-lg font-semibold tracking-tight">Password</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Change the password for email sign-in. Google and GitHub accounts keep using those providers.
      </p>
      <form onSubmit={(event) => void onSubmit(event)} className="mt-5 grid gap-4 sm:max-w-md">
        <div className="grid gap-1.5">
          <Label htmlFor="currentPassword">Current password</Label>
          <Input id="currentPassword" name="currentPassword" type="password" autoComplete="current-password" className="h-10" />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="newPassword">New password</Label>
          <Input
            id="newPassword"
            name="newPassword"
            type="password"
            autoComplete="new-password"
            minLength={PASSWORD_MIN}
            className="h-10"
          />
          <p className="text-xs text-muted-foreground">At least {PASSWORD_MIN} characters.</p>
        </div>
        {error && (
          <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error}
          </p>
        )}
        {done && (
          <p role="status" className="rounded-lg bg-brand/10 px-3 py-2 text-sm text-brand-dark">
            Password updated.
          </p>
        )}
        <Button type="submit" className="h-10 w-fit rounded-full px-5" disabled={pending}>
          {pending && <Loader2Icon className="animate-spin" />}
          Update password
        </Button>
      </form>
    </section>
  )
}

function SignOutCard() {
  const { signOut } = useAuth()
  const [pending, setPending] = React.useState(false)

  return (
    <section className="rounded-[2rem] border border-border/60 bg-card/70 p-6 shadow-[0_8px_32px_-12px_rgba(76,29,149,0.15)]">
      <h2 className="text-lg font-semibold tracking-tight">Sign out</h2>
      <p className="mt-2 text-sm text-muted-foreground">Sign out of BuildDora on this browser.</p>
      <Button
        variant="outline"
        className="mt-5 h-10 rounded-full px-5"
        disabled={pending}
        onClick={async () => {
          setPending(true)
          await signOut()
          setPending(false)
        }}
      >
        {pending && <Loader2Icon className="animate-spin" />}
        Sign out
      </Button>
    </section>
  )
}
