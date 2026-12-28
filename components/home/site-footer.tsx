import Link from "next/link"

import { Logo } from "@/components/home/logo"

const FOOTER_LINKS = [
  { label: "How it works", href: "/#steps" },
  { label: "Showcase", href: "/#showcase" },
  { label: "Features", href: "/#features" },
  { label: "Pricing", href: "/#pricing" },
  { label: "Plans", href: "/pricing" },
  { label: "Redeem", href: "/redeem" },
  { label: "FAQ", href: "/#faq" },
]

const LEGAL_LINKS = [
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
  { label: "Support", href: "/support" },
]

export function SiteFooter() {
  return (
    <footer className="relative px-4 pb-10 sm:px-6">
      <div className="mx-auto max-w-6xl border-t border-border pt-10">
        <div className="flex flex-col items-center gap-8 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-sm text-center sm:text-left">
            <Link href="/" aria-label="BuildDora home" className="inline-flex">
              <Logo className="size-9 rounded-2xl" />
            </Link>
            <p className="mt-4 text-base font-semibold tracking-tight">
              BuildDora — AI Mobile App & Website Studio.
            </p>
            <p className="mt-2 text-sm text-pretty text-muted-foreground">
              Prompt multi-screen iOS & Android apps, switch themes, preview live, and publish — with a built-in AI
              website builder.
            </p>
          </div>
          <nav className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            {FOOTER_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row">
          <p>© {new Date().getFullYear()} BuildDora. All rights reserved.</p>
          <nav className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
            {LEGAL_LINKS.map((link) => (
              <Link key={link.label} href={link.href} className="font-medium transition-colors hover:text-foreground">
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  )
}
