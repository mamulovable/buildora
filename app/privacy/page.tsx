import type { Metadata } from "next"
import Link from "next/link"

import { LegalPage } from "@/components/home/legal-page"
import { MarketingShell } from "@/components/home/marketing-shell"
import { COMPANY_NAME, SITE_NAME, SUPPORT_EMAIL } from "@/lib/site"

export const metadata: Metadata = {
  title: `Privacy Policy — ${SITE_NAME}`,
  description: `How ${SITE_NAME} and ${COMPANY_NAME} collect, use, and protect your information.`,
}

export default function PrivacyPage() {
  return (
    <MarketingShell>
      <LegalPage eyebrow="Legal" title="Privacy Policy" updated="December 27, 2026">
        <section className="space-y-3">
          <p>
            This Privacy Policy explains how {COMPANY_NAME} (“we”, “us”) collects, uses, and shares information when you
            use {SITE_NAME}, our AI studio for building mobile apps and websites.
          </p>
        </section>

        <section className="space-y-3">
          <h2>Information we collect</h2>
          <ul>
            <li>Account details such as your name, email address, and profile image from email or social sign-in.</li>
            <li>Project content you create, including prompts, generated screens, uploaded assets, and publish settings.</li>
            <li>Billing details needed to start checkout. Card payments are processed by our payment provider, Bachs.</li>
            <li>Usage data such as credit consumption, plan status, device/browser type, and diagnostic logs.</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2>How we use information</h2>
          <ul>
            <li>To create and secure your account, and to keep you signed in.</li>
            <li>To generate, preview, edit, export, and publish the apps and sites you request.</li>
            <li>To meter credits, fulfill subscriptions and top-ups, and provide support.</li>
            <li>To protect the service against abuse, debug issues, and improve {SITE_NAME}.</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2>How we share information</h2>
          <p>
            We share information with service providers that help us run {SITE_NAME}, including authentication, hosting,
            storage, AI model providers, image generation, email, and payments. We do not sell your personal information.
            We may disclose information if required by law or to protect our users, our rights, or the service.
          </p>
        </section>

        <section className="space-y-3">
          <h2>Cookies and sessions</h2>
          <p>
            We use essential cookies to keep you signed in and to complete social sign-in. These cookies are required for
            the product to work. You can clear them in your browser, which will sign you out.
          </p>
        </section>

        <section className="space-y-3">
          <h2>Retention and security</h2>
          <p>
            We keep account and project data for as long as your account is active, and for a reasonable period afterward
            if needed for billing, security, or legal obligations. We use access controls and encrypted transport, but no
            online service is completely risk-free.
          </p>
        </section>

        <section className="space-y-3">
          <h2>Your choices</h2>
          <p>
            You can review account details in{" "}
            <Link href="/settings">Settings</Link>, manage billing from{" "}
            <Link href="/billing">Usage & billing</Link>, and contact us to request access, correction, or deletion of
            personal information where applicable law provides those rights.
          </p>
        </section>

        <section className="space-y-3">
          <h2>Contact</h2>
          <p>
            Questions about this policy can be sent to{" "}
            <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> or through our{" "}
            <Link href="/support">Support</Link> page. {SITE_NAME} is operated by {COMPANY_NAME}.
          </p>
        </section>
      </LegalPage>
    </MarketingShell>
  )
}
