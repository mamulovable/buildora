import type { Metadata } from "next"

import { MarketingShell } from "@/components/home/marketing-shell"
import { RedeemForm } from "@/components/ltd/redeem-form"
import { listLtdPlans, toSessionLtdPlan } from "@/lib/ltd"

export const metadata: Metadata = {
  title: "Redeem a lifetime code — BuildDora",
  description: "Redeem a BuildDora lifetime deal code and unlock the plan that belongs to it.",
}

export const dynamic = "force-dynamic"

export default async function RedeemPage() {
  const plans = (await listLtdPlans().catch(() => [])).filter((plan) => plan.active).map(toSessionLtdPlan)

  return (
    <MarketingShell>
      <main className="relative mx-auto w-full max-w-5xl px-4 pt-14 pb-24 sm:px-6 sm:pt-20">
        <p className="text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase">Lifetime deal</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-balance sm:text-5xl">Redeem your code</h1>
        <p className="mt-4 max-w-2xl text-base text-pretty text-muted-foreground">
          Enter the code from your lifetime purchase. After it is accepted, this account keeps that plan and its monthly credits.
        </p>
        <div className="mt-10">
          <RedeemForm plans={plans} />
        </div>
      </main>
    </MarketingShell>
  )
}
