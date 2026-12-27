import type { Metadata } from "next"

import { ResumeCheckout } from "@/components/billing/resume-checkout"
import { UsageBilling } from "@/components/billing/usage-billing"
import { SignInDialogProvider } from "@/components/home/sign-in-dialog"
import { SiteFooter } from "@/components/home/site-footer"
import { SiteHeader } from "@/components/home/site-header"

export const metadata: Metadata = {
  title: "Usage & billing — BuildDora",
  description: "See your plan, the credits you have left, and how many projects you've used.",
}

export default async function BillingPage({
  searchParams,
}: {
  searchParams: Promise<{ plan?: string; topup?: string }>
}) {
  const { plan, topup } = await searchParams
  return (
    <SignInDialogProvider>
      <div className="relative flex min-h-screen flex-col overflow-x-hidden bg-background">
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[700px] overflow-hidden">
          <div className="absolute -top-40 left-1/2 size-[520px] -translate-x-[110%] animate-blob rounded-full bg-brand/25 blur-[100px]" />
          <div className="absolute -top-20 left-1/2 size-[480px] translate-x-[10%] animate-blob rounded-full bg-brand-accent/20 blur-[100px] [animation-delay:-6s]" />
          <div className="absolute inset-x-0 bottom-0 h-40 bg-linear-to-b from-transparent to-background" />
        </div>

        <SiteHeader />

        <main className="relative mx-auto w-full max-w-5xl flex-1 px-4 pb-24 sm:px-6">
          <section className="pt-14 pb-8 sm:pt-20">
            <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">Usage &amp; billing</h1>
            <p className="mt-4 text-base text-pretty text-muted-foreground">
              Your plan, the credits you have left, and how many projects you&apos;ve used.
            </p>
          </section>

          <ResumeCheckout plan={plan} topup={topup} />
          <UsageBilling />
        </main>

        <SiteFooter />
      </div>
    </SignInDialogProvider>
  )
}
