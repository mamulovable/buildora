import type { Metadata } from "next"
import Link from "next/link"

import { LegalPage } from "@/components/home/legal-page"
import { MarketingShell } from "@/components/home/marketing-shell"
import { COMPANY_NAME, SITE_NAME, SUPPORT_EMAIL } from "@/lib/site"

export const metadata: Metadata = {
  title: `Terms of Service — ${SITE_NAME}`,
  description: `Terms that govern use of ${SITE_NAME}, operated by ${COMPANY_NAME}.`,
}

export default function TermsPage() {
  return (
    <MarketingShell>
      <LegalPage eyebrow="Legal" title="Terms of Service" updated="December 27, 2026">
        <section className="space-y-3">
          <p>
            These Terms of Service govern your use of {SITE_NAME}, operated by {COMPANY_NAME}. By creating an account or
            using the studio, you agree to these terms and to our{" "}
            <Link href="/privacy">Privacy Policy</Link>.
          </p>
        </section>

        <section className="space-y-3">
          <h2>The service</h2>
          <p>
            {SITE_NAME} lets you describe mobile apps and websites, generate and edit them with AI, preview the result,
            connect backends and integrations, and export or publish when your plan allows. Features and limits depend on
            your plan and available credits.
          </p>
        </section>

        <section className="space-y-3">
          <h2>Accounts</h2>
          <p>
            You must provide accurate account information and keep your sign-in credentials secure. You are responsible
            for activity under your account. You must be able to form a binding contract to use paid plans.
          </p>
        </section>

        <section className="space-y-3">
          <h2>Plans, credits, and payments</h2>
          <ul>
            <li>Paid plans are billed monthly in USD unless we say otherwise at checkout.</li>
            <li>Credits meter AI work. Unused monthly credits follow the rules shown on the pricing page.</li>
            <li>Optional top-up packs add credits that do not expire, after payment is confirmed.</li>
            <li>You can cancel a subscription and keep access until the end of the period you already paid for.</li>
            <li>Payments are processed by Bachs. Failed or reversed payments may pause paid features.</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2>Your content</h2>
          <p>
            You keep ownership of the prompts, assets, and projects you create. You grant us a limited license to host,
            process, and display that content so we can operate {SITE_NAME}. You are responsible for having the rights to
            the material you upload and for the apps and sites you publish.
          </p>
        </section>

        <section className="space-y-3">
          <h2>Acceptable use</h2>
          <p>
            Do not misuse the service, attempt to bypass plan limits, interfere with other users, generate unlawful or
            harmful content, or reverse engineer the platform except where the law allows. We may suspend accounts that
            violate these terms.
          </p>
        </section>

        <section className="space-y-3">
          <h2>AI output</h2>
          <p>
            Generated apps, copy, and images can be incomplete or incorrect. Review everything before you rely on it,
            publish it, or share it with customers. {SITE_NAME} is a building tool, not a substitute for your own review.
          </p>
        </section>

        <section className="space-y-3">
          <h2>Disclaimer and limitation of liability</h2>
          <p>
            The service is provided “as is”. To the fullest extent permitted by law, {COMPANY_NAME} is not liable for
            indirect, incidental, or consequential damages, or for lost profits or data, arising from your use of{" "}
            {SITE_NAME}. Our total liability for any claim is limited to the amount you paid us for the service in the
            three months before the claim.
          </p>
        </section>

        <section className="space-y-3">
          <h2>Changes</h2>
          <p>
            We may update these terms as the product changes. Continued use after an update means you accept the revised
            terms. If you do not agree, stop using {SITE_NAME} and contact us to close your account.
          </p>
        </section>

        <section className="space-y-3">
          <h2>Contact</h2>
          <p>
            Questions about these terms can be sent to{" "}
            <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> or through our{" "}
            <Link href="/support">Support</Link> page.
          </p>
        </section>
      </LegalPage>
    </MarketingShell>
  )
}
