"use client"

import Link from "next/link"
import * as React from "react"
import { CheckIcon, CoinsIcon, FolderPlusIcon, LayersIcon, Loader2Icon, SmartphoneIcon, SparklesIcon, type LucideIcon } from "lucide-react"
import { format } from "date-fns"

import { useAuth } from "@/lib/auth-client"
import {
  PLANS,
  isPaidPlan,
  monthlyCreditsFor,
  nativePublishFeature,
  planPriceLabel,
  suggestedUpgradePlan,
  type CheckoutPlanId,
  type TopupPackId,
  type UpgradeReason,
} from "@/lib/plans"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"

const REASONS: Record<UpgradeReason, { icon: LucideIcon; title: string; description: (next: CheckoutPlanId) => string }> = {
  projects: {
    icon: FolderPlusIcon,
    title: "You've used your project slots",
    description: (next) => `Upgrade to ${PLANS[next].name} for more projects.`,
  },
  screens: {
    icon: LayersIcon,
    title: "This app needs more screens",
    description: (next) => `Upgrade to ${PLANS[next].name} to build up to ${PLANS[next].maxScreens} screens per project.`,
  },
  credits: {
    icon: CoinsIcon,
    title: "You're out of credits",
    description: (next) => `Upgrade to ${PLANS[next].name} for ${monthlyCreditsFor(next).toLocaleString()} credits every month.`,
  },
  "native-publish": {
    icon: SmartphoneIcon,
    title: "Unlock this native export",
    description: () =>
      "Pro and Agency export Android and iOS builds for Google Play and the App Store. You can still publish as a website on Free and Starter.",
  },
  export: {
    icon: SmartphoneIcon,
    title: "Unlock code export",
    description: () => "ZIP export is part of Pro and higher, including Pro LTD.",
  },
  github: {
    icon: SmartphoneIcon,
    title: "Unlock GitHub push",
    description: () => "GitHub push is part of Pro and higher, including Pro LTD.",
  },
  backend: {
    icon: SparklesIcon,
    title: "Unlock Cloud Backend",
    description: () => "Cloud Backend is part of Pro and higher, including Pro LTD.",
  },
  powers: {
    icon: SparklesIcon,
    title: "Unlock Powers",
    description: () => "Powers are part of Pro and higher, including Pro LTD.",
  },
  ops: {
    icon: SparklesIcon,
    title: "Unlock Ops tools",
    description: () => "Ops tools are part of Agency, including Agency LTD.",
  },
}

/** Sends the browser to a billing page from `/api/billing`. */
export function useBillingRedirect() {
  const [pending, setPending] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  const redirect = React.useCallback(
    async (action: "upgrade" | "manage" | "topup", plan?: CheckoutPlanId, options?: { topup?: TopupPackId }) => {
      setPending(true)
      setError(null)
      const response = await fetch("/api/billing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          ...(plan ? { plan } : {}),
          ...(options?.topup ? { topup: options.topup } : {}),
        }),
      }).catch(() => null)
      const body = await response?.json().catch(() => null)
      if (response?.ok && body?.url) {
        window.location.href = body.url
        return
      }
      setPending(false)
      setError(body?.error ?? "Couldn't reach the server. Check your connection and try again.")
    },
    []
  )

  return { redirect, pending, error }
}

const UpgradeDialogContext = React.createContext<((reason: UpgradeReason) => void) | null>(null)

/** Opens the popup explaining a plan limit the person ran into. */
export function useUpgradeDialog() {
  const openUpgrade = React.useContext(UpgradeDialogContext)
  if (!openUpgrade) throw new Error("useUpgradeDialog must be used within UpgradeDialogProvider")
  return openUpgrade
}

export function UpgradeDialogProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = React.useState(false)
  const [reason, setReason] = React.useState<UpgradeReason>("credits")
  const openUpgrade = React.useCallback((next: UpgradeReason) => {
    setReason(next)
    setOpen(true)
  }, [])

  return (
    <UpgradeDialogContext.Provider value={openUpgrade}>
      {children}
      <UpgradeDialog reason={reason} open={open} onOpenChange={setOpen} />
    </UpgradeDialogContext.Provider>
  )
}

function UpgradeDialog({ reason, open, onOpenChange }: { reason: UpgradeReason; open: boolean; onOpenChange: (open: boolean) => void }) {
  const { user } = useAuth()
  const { redirect, pending, error } = useBillingRedirect()
  const suggested = suggestedUpgradePlan(user?.plan ?? "free")
  // Native exports start at Pro, so never suggest Starter for that reason.
  const nextPlan: CheckoutPlanId = reason === "native-publish" && suggested === "starter" ? "pro" : suggested
  const { icon: Icon, title, description } = REASONS[reason]
  const onTopTier = user && isPaidPlan(user.plan) && (user.plan === "agency" || (reason !== "native-publish" && user.plan === nextPlan))

  if (onTopTier || ((user?.plan === "agency" || user?.plan === "pro") && reason === "credits")) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="gap-5 rounded-3xl p-6 sm:max-w-sm">
          <DialogHeader className="items-center text-center">
            <span className="mb-1 flex size-12 items-center justify-center rounded-2xl bg-linear-to-br from-brand/15 to-brand-accent/15 text-brand">
              <CoinsIcon className="size-5" />
            </span>
            <DialogTitle className="text-lg font-semibold tracking-tight">You&apos;ve used this month&apos;s credits</DialogTitle>
            <DialogDescription>
              {user?.currentPeriodEnd && !user.cancelAtPeriodEnd && isPaidPlan(user.plan)
                ? `You'll get ${monthlyCreditsFor(user.plan).toLocaleString()} more when your plan renews on ${format(new Date(user.currentPeriodEnd), "MMMM d")}. You can also buy a top-up pack.`
                : "You don't have enough credits left for this."}
            </DialogDescription>
          </DialogHeader>
          <Button variant="outline" className="h-10 rounded-full" render={<Link href="/pricing" />} nativeButton={false} onClick={() => onOpenChange(false)}>
            See plans and top-ups
          </Button>
        </DialogContent>
      </Dialog>
    )
  }

  const highlights = [
    `${monthlyCreditsFor(nextPlan).toLocaleString()} credits every month`,
    PLANS[nextPlan].maxProjects === null ? "Unlimited projects" : `Up to ${PLANS[nextPlan].maxProjects} projects`,
    `Up to ${PLANS[nextPlan].maxScreens} screens per project`,
    nativePublishFeature(nextPlan) || "Publish as a website",
  ]

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-5 overflow-hidden rounded-3xl p-0 sm:max-w-md">
        <div className="bg-brand px-6 pt-6 pb-5 text-white">
          <span className="mb-3 flex size-11 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm">
            <Icon className="size-5" />
          </span>
          <DialogHeader className="gap-1 text-left">
            <DialogTitle className="text-xl font-semibold tracking-tight text-white">{title}</DialogTitle>
            <DialogDescription className="text-white/85">{description(nextPlan)}</DialogDescription>
          </DialogHeader>
        </div>

        <div className="space-y-4 px-6 pb-6">
          <ul className="space-y-2">
            {highlights.map((item) => (
              <li key={item} className="flex items-center gap-2.5 text-sm">
                <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-brand/10 text-brand-dark">
                  <CheckIcon className="size-3" />
                </span>
                {item}
              </li>
            ))}
          </ul>

          {error && (
            <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {error}
            </p>
          )}

          <div className="space-y-2">
            <Button
              className="h-11 w-full rounded-full bg-brand text-white shadow-md shadow-brand/30 hover:opacity-95"
              disabled={pending}
              onClick={() => {
                const paid = isPaidPlan(user?.plan ?? "free")
                if (paid) {
                  void redirect("manage", nextPlan)
                  return
                }
                void redirect("upgrade", nextPlan)
              }}
            >
              {pending ? <Loader2Icon className="animate-spin" /> : <SparklesIcon />}
              {isPaidPlan(user?.plan ?? "free")
                ? `Change to ${PLANS[nextPlan].name}`
                : `Join ${PLANS[nextPlan].name} for ${planPriceLabel(nextPlan)}/month`}
            </Button>
            <Button variant="ghost" className="h-10 w-full rounded-full text-muted-foreground" render={<Link href="/pricing" />} nativeButton={false} onClick={() => onOpenChange(false)}>
              Compare plans
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
