import type { ReactNode } from "react"

import { SignInDialogProvider } from "@/components/home/sign-in-dialog"
import { SiteFooter } from "@/components/home/site-footer"
import { SiteHeader } from "@/components/home/site-header"

export function MarketingShell({ children }: { children: ReactNode }) {
  return (
    <SignInDialogProvider>
      <div className="relative flex min-h-screen flex-col overflow-x-hidden bg-background">
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[700px] overflow-hidden">
          <div className="absolute -top-40 left-1/2 size-[520px] -translate-x-[110%] animate-blob rounded-full bg-brand/25 blur-[100px]" />
          <div className="absolute -top-20 left-1/2 size-[480px] translate-x-[10%] animate-blob rounded-full bg-brand-accent/20 blur-[100px] [animation-delay:-6s]" />
          <div className="absolute inset-x-0 bottom-0 h-40 bg-linear-to-b from-transparent to-background" />
        </div>
        <SiteHeader />
        <div className="relative flex-1">{children}</div>
        <SiteFooter />
      </div>
    </SignInDialogProvider>
  )
}
