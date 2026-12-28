import type { Metadata } from "next"
import Link from "next/link"

import { MarketingShell } from "@/components/home/marketing-shell"
import { SITE_NAME } from "@/lib/site"

export const metadata: Metadata = {
  title: `Page not found — ${SITE_NAME}`,
  description: "That BuildDora page does not exist.",
}

export default function NotFound() {
  return (
    <MarketingShell>
      <main className="relative mx-auto flex w-full max-w-xl flex-col items-center px-4 pt-24 pb-24 text-center sm:px-6">
        <p className="text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase">404</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-balance sm:text-5xl">This page isn’t here.</h1>
        <p className="mt-4 text-base text-pretty text-muted-foreground">
          The link may be outdated, or the page may have moved. Head home to keep building, or visit support if you need a
          hand.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex h-11 items-center justify-center rounded-full bg-foreground px-5 text-sm font-semibold text-background transition-transform hover:scale-[1.02]"
          >
            Back to {SITE_NAME}
          </Link>
          <Link
            href="/support"
            className="inline-flex h-11 items-center justify-center rounded-full border border-border bg-background px-5 text-sm font-semibold transition-colors hover:bg-muted"
          >
            Contact support
          </Link>
        </div>
      </main>
    </MarketingShell>
  )
}
