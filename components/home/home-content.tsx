"use client"

import { ClosingCta, HeroIntro, StorySections } from "@/components/home/landing-sections"
import { HeroWorkspaceMockup } from "@/components/home/hero-workspace-mockup"
import { ProjectsSection } from "@/components/home/projects-section"
import { PromptComposer } from "@/components/home/prompt-composer"
import { SiteFooter } from "@/components/home/site-footer"
import { useAuth } from "@/lib/auth-client"

export function HomeContent() {
  const { user } = useAuth()

  // Guest/marketing landing is the default (including SSR + auth pending) so the
  // page stays SEO-friendly and doesn't flash the logged-in projects shell.
  if (user) {
    const firstName = user.name.trim().split(/\s+/)[0]
    return (
      <main className="relative mx-auto max-w-6xl px-4 pt-16 pb-24 sm:px-6 sm:pt-24">
        <div id="composer" className="mx-auto mb-16 w-full max-w-3xl scroll-mt-28">
          <div className="mb-10 text-center">
            <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
              Welcome back{firstName ? `, ${firstName}` : ""}
            </h1>
            <p className="mt-3 text-base text-pretty text-muted-foreground sm:text-lg">
              What mobile app or website should we build next?
            </p>
          </div>
          <PromptComposer />
        </div>
        <ProjectsSection />
      </main>
    )
  }

  return (
    <>
      <main className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <section className="pt-14 pb-6 sm:pt-20">
          <HeroIntro />
          <HeroWorkspaceMockup />
        </section>

        <section id="composer" className="scroll-mt-28 pt-16 pb-6 sm:pt-20">
          <div className="mx-auto mb-8 max-w-2xl text-center">
            <p className="text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase">
              Start here
            </p>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
              Describe your mobile app or website.
            </h2>
            <p className="mt-3 text-sm text-pretty text-muted-foreground sm:text-base">
              Your prompt opens the BuildDora workspace — or the sign-in flow if you&apos;re not logged in yet.
            </p>
          </div>
          <div className="mx-auto w-full max-w-3xl">
            <PromptComposer />
          </div>
        </section>

        <div className="pt-20 pb-24 sm:pt-28">
          <StorySections />
        </div>

        <div className="pb-24">
          <ProjectsSection />
        </div>

        <div className="pb-16">
          <ClosingCta />
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
