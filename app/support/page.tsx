import type { Metadata } from "next"
import Link from "next/link"

import { MarketingShell } from "@/components/home/marketing-shell"
import { COMPANY_NAME, SITE_NAME, SUPPORT_EMAIL } from "@/lib/site"

export const metadata: Metadata = {
  title: `Support — ${SITE_NAME}`,
  description: `Get help with ${SITE_NAME} accounts, billing, builds, and publishing.`,
}

const TOPICS = [
  {
    title: "Account and sign-in",
    body: "Use the same email or social provider you signed up with. You can review your account, plan, and sign-out controls in Settings.",
    href: "/settings",
    label: "Open settings",
  },
  {
    title: "Plans and billing",
    body: "Starter, Pro, and Agency are monthly USD plans. Usage, invoices, upgrades, and credit top-ups live on the billing page.",
    href: "/billing",
    label: "Usage & billing",
  },
  {
    title: "Building and publishing",
    body: "Prompt a project from the home page, then refine it in the workspace. Native export and publish options depend on your plan.",
    href: "/pricing",
    label: "Compare plans",
  },
] as const

export default function SupportPage() {
  return (
    <MarketingShell>
      <main className="relative mx-auto w-full max-w-3xl px-4 pt-14 pb-24 sm:px-6 sm:pt-20">
        <p className="text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase">Support</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-balance sm:text-5xl">How can we help?</h1>
        <p className="mt-4 text-base text-pretty text-muted-foreground sm:text-lg">
          {SITE_NAME} is operated by {COMPANY_NAME}. Email us and include the account email plus a short description of
          the issue.
        </p>

        <section className="mt-10 rounded-[2rem] border border-border/60 bg-card/70 p-6 shadow-[0_8px_32px_-12px_rgba(76,29,149,0.15)]">
          <h2 className="text-lg font-semibold tracking-tight">Contact</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            We usually reply within two business days. For billing questions, include the plan name and the email on the
            receipt.
          </p>
          <a
            href={`mailto:${SUPPORT_EMAIL}`}
            className="mt-5 inline-flex h-11 items-center justify-center rounded-full bg-foreground px-5 text-sm font-semibold text-background transition-transform hover:scale-[1.02]"
          >
            Email {SUPPORT_EMAIL}
          </a>
        </section>

        <section className="mt-8 grid gap-4">
          {TOPICS.map((topic) => (
            <article key={topic.title} className="rounded-2xl border border-border bg-card p-5">
              <h2 className="text-base font-semibold tracking-tight">{topic.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{topic.body}</p>
              <Link href={topic.href} className="mt-3 inline-flex text-sm font-medium text-foreground underline-offset-4 hover:underline">
                {topic.label}
              </Link>
            </article>
          ))}
        </section>

        <p className="mt-10 text-sm text-muted-foreground">
          See also the{" "}
          <Link href="/#faq" className="font-medium text-foreground underline-offset-4 hover:underline">
            FAQ
          </Link>
          ,{" "}
          <Link href="/privacy" className="font-medium text-foreground underline-offset-4 hover:underline">
            Privacy Policy
          </Link>
          , and{" "}
          <Link href="/terms" className="font-medium text-foreground underline-offset-4 hover:underline">
            Terms of Service
          </Link>
          .
        </p>
      </main>
    </MarketingShell>
  )
}
