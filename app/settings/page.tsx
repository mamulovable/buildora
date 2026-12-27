import type { Metadata } from "next"

import { AccountSettings } from "@/components/settings/account-settings"
import { MarketingShell } from "@/components/home/marketing-shell"

export const metadata: Metadata = {
  title: "Settings — BuildDora",
  description: "Manage your BuildDora account, plan, password, and sign-in.",
}

export default function SettingsPage() {
  return (
    <MarketingShell>
      <main className="relative mx-auto w-full max-w-3xl px-4 pt-14 pb-24 sm:px-6 sm:pt-20">
        <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">Settings</h1>
        <p className="mt-4 text-base text-pretty text-muted-foreground">
          Account details, plan and billing, password, and sign-out.
        </p>
        <div className="mt-10">
          <AccountSettings />
        </div>
      </main>
    </MarketingShell>
  )
}
