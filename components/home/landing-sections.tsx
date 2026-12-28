"use client"

import Link from "next/link"
import * as React from "react"
import {
  CheckIcon,
  Code2Icon,
  CopyIcon,
  GlobeIcon,
  LayersIcon,
  MonitorSmartphoneIcon,
  PaletteIcon,
  QrCodeIcon,
  ServerIcon,
} from "lucide-react"

import { useAuth } from "@/lib/auth-client"
import { checkoutIntentPath, saveCheckoutIntent, startCheckoutIntent } from "@/lib/checkout-intent"
import { SET_PROMPT_EVENT, SHOWCASE_PROMPTS } from "@/lib/home-data"
import {
  CHECKOUT_PLAN_IDS,
  PLAN_MONTHLY_CREDITS,
  PLANS,
  nativePublishFeature,
  planPriceLabel,
} from "@/lib/plans"
import { cn } from "@/lib/utils"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { useSignInDialog } from "@/components/home/sign-in-dialog"

const HERO_BULLETS = [
  "Multi-screen iOS & Android apps",
  "Built-in AI website builder included",
  "Cloud Backend, Code Export & Publish",
] as const

const STEPS = [
  {
    number: "1",
    title: "Describe your app or website in plain English.",
    body: "Tell BuildDora what you want to ship — screens, flows, tone, and platform. No scaffolding required.",
  },
  {
    number: "2",
    title: "Refine on the multi-screen visual canvas.",
    body: "Switch Light & Dark themes, click through the live phone & QR preview, or inspect the generated code.",
  },
  {
    number: "3",
    title: "Connect Cloud Backend, add Powers & Ops, export or publish.",
    body: "Wire auth and data, add integrations, export real code, or publish directly when you’re ready.",
  },
] as const

const FEATURES = [
  {
    title: "Multi-Screen Visual Canvas",
    body: "Generate and iterate on full app flows side-by-side — sign in, browse, detail, and tracking in one view.",
    icon: LayersIcon,
    visual: "canvas",
  },
  {
    title: "Instant Light & Dark Themes",
    body: "Try Ember, Midnight, Basil, Berry Pop, and Harbor Blue without rewriting screens.",
    icon: PaletteIcon,
    visual: "themes",
  },
  {
    title: "Live Phone & QR Preview",
    body: "Test every tap in a realistic phone frame, or scan a QR to try it on your device before publishing.",
    icon: QrCodeIcon,
    visual: "preview",
  },
  {
    title: "Built-in AI Website Builder",
    body: "Ship your mobile app and its marketing site or web app in the same workspace.",
    icon: GlobeIcon,
    visual: "website",
  },
  {
    title: "Cloud Backend, Powers & Ops",
    body: "Auth, database, integrations, and operational tools built in — without leaving the studio.",
    icon: ServerIcon,
    visual: "backend",
  },
  {
    title: "Real Code View & Full Export",
    body: "Inspect or export clean code with zero lock-in. Own the project when you leave.",
    icon: Code2Icon,
    visual: "code",
  },
] as const

const MONTHLY_PLANS = CHECKOUT_PLAN_IDS.map((id) => ({
  id,
  name: PLANS[id].name,
  price: planPriceLabel(id),
  period: "per month",
  featured: id === "pro",
  badge: id === "pro" ? "Most Popular" : undefined,
  tagline: PLANS[id].tagline,
  features:
    id === "starter"
      ? [
          `${PLANS[id].maxProjects} active projects`,
          `${PLAN_MONTHLY_CREDITS[id].toLocaleString()} AI credits/month`,
          "Multi-screen visual canvas",
          "Light & Dark themes",
          "Live phone and QR preview",
          "Code view",
        ]
      : [
          `${PLANS[id].maxProjects} active projects`,
          `${PLAN_MONTHLY_CREDITS[id].toLocaleString()} AI credits/month`,
          "Multi-screen canvas",
          "Cloud Backend",
          "Full Code Export",
          nativePublishFeature(id) || "Publish as a website",
        ],
}))

const FAQ_ITEMS = [
  {
    id: "native-apps",
    question: "Does BuildDora output real iOS & Android mobile apps?",
    answer:
      "Yes. Prompt a multi-screen mobile app, refine it on the visual canvas, preview in a live phone frame or via QR, then export code or follow the App Publish workflow for native builds.",
  },
  {
    id: "website-builder",
    question: "How does the built-in AI website builder work?",
    answer:
      "The same studio that builds mobile apps also builds websites. Choose the website platform when you prompt, iterate in the workspace, and publish with a custom domain on Pro and above.",
  },
  {
    id: "backend-export",
    question: "What are Cloud Backend and Code Export?",
    answer:
      "Cloud Backend connects auth, database, and related services from the workspace. Code Export lets you inspect and download clean project code so you’re never locked into BuildDora.",
  },
  {
    id: "credits",
    question: "How do AI credits work?",
    answer:
      "Paid plans include a monthly USD credit allotment: Starter 150, Pro 400, Agency 1,000. Credits power builds and edits, and optional top-up packs add credits that never expire.",
  },
  {
    id: "subscriptions",
    question: "Are these monthly subscriptions?",
    answer:
      "Yes. Starter, Pro, and Agency are monthly USD subscriptions. You can cancel anytime and keep the plan until the period you've paid for ends.",
  },
] as const

function SectionIntro({
  eyebrow,
  title,
  description,
  className,
}: {
  eyebrow: string
  title: string
  description?: string
  className?: string
}) {
  return (
    <div className={cn("mx-auto max-w-2xl text-center", className)}>
      <p className="text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase">{eyebrow}</p>
      <h2 className="mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl sm:leading-[1.12]">
        {title}
      </h2>
      {description ? (
        <p className="mt-4 text-base text-pretty text-muted-foreground sm:text-lg">{description}</p>
      ) : null}
    </div>
  )
}

export function HeroIntro() {
  return (
    <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
      <span className="mb-6 inline-flex items-center rounded-full border border-border bg-background px-3.5 py-1 text-xs font-medium text-foreground">
        AI Mobile App & Website Studio · iOS, Android & Web
      </span>

      <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-6xl sm:leading-[1.05]">
        Lovable for iOS & Android mobile apps.
      </h1>

      <p className="mt-5 max-w-2xl text-base text-pretty text-muted-foreground sm:text-lg">
        Prompt to a multi-screen mobile app, switch Light & Dark themes, test in a live phone preview,
        connect a cloud backend, and publish in minutes. Plus a built-in AI website builder included.
      </p>

      <ul className="mt-7 flex flex-col items-start gap-2.5 text-left text-sm sm:items-center sm:text-base">
        {HERO_BULLETS.map((item) => (
          <li key={item} className="flex items-center gap-2.5">
            <span className="flex size-5 shrink-0 items-center justify-center rounded-full border border-border bg-background">
              <CheckIcon className="size-3 text-emerald-600" />
            </span>
            <span className="font-medium text-foreground/90">{item}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function StorySections() {
  return (
    <div className="space-y-24 sm:space-y-32">
      <HowItWorksSection />
      <ShowcaseSection />
      <FeatureBento />
      <LandingPricing />
      <LandingFaq />
    </div>
  )
}

function HowItWorksSection() {
  return (
    <section id="steps" className="scroll-mt-28">
      <SectionIntro
        eyebrow="How it works"
        title="From prompt to published app in three steps."
        description="Stay in one workspace — chat, canvas, preview, backend, and publish."
      />

      <div className="mt-12 grid items-stretch gap-6 lg:grid-cols-[0.95fr_1.05fr] lg:gap-10">
        <ol className="space-y-4">
          {STEPS.map((step) => (
            <li key={step.number} className="rounded-2xl border border-border bg-card p-5 sm:p-6">
              <div className="flex gap-4">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-background text-sm font-semibold">
                  {step.number}
                </span>
                <div>
                  <h3 className="text-base font-semibold tracking-tight sm:text-lg">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.body}</p>
                </div>
              </div>
            </li>
          ))}
        </ol>

        <HowItWorksCard />
      </div>
    </section>
  )
}

function HowItWorksCard() {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card">
      <div className="border-b border-border bg-muted/30 px-4 py-2.5 text-xs font-medium text-muted-foreground">
        Illustrative conversation · prompt → multi-screen app
      </div>
      <div className="grid sm:grid-cols-2">
        <div className="space-y-3 border-b border-border p-4 sm:border-r sm:border-b-0 sm:p-5">
          <div className="ml-auto max-w-[90%] rounded-2xl rounded-br-md bg-foreground px-3 py-2 text-[12px] leading-relaxed text-background">
            Build Nibble — food delivery with sign in, browse, menu, and tracking.
          </div>
          <div className="max-w-[95%] rounded-2xl rounded-tl-md border border-border bg-muted/40 px-3 py-2 text-[12px] leading-relaxed">
            <p className="font-medium">Done. Four screens are on the canvas.</p>
            <p className="mt-1.5 text-muted-foreground">Ember theme active. Open App Preview or switch to Midnight.</p>
          </div>
          <div className="ml-auto max-w-[90%] rounded-2xl rounded-br-md bg-foreground px-3 py-2 text-[12px] leading-relaxed text-background">
            Also generate a marketing website for Nibble.
          </div>
          <div className="max-w-[95%] rounded-2xl rounded-tl-md border border-border bg-muted/40 px-3 py-2 text-[12px] leading-relaxed text-muted-foreground">
            Website draft ready in the same workspace — hero, waitlist, and publish flow.
          </div>
        </div>
        <div className="bg-muted/20 p-4 sm:p-5">
          <div className="mb-3 flex items-center gap-2 text-[11px] font-medium text-muted-foreground">
            <MonitorSmartphoneIcon className="size-3.5" />
            Canvas · 4 screens
          </div>
          <div className="grid grid-cols-2 gap-2">
            {["Sign In", "Browse", "Menu", "Track"].map((label, i) => (
              <div key={label} className="rounded-xl border border-border bg-background p-2">
                <p className="mb-1.5 text-[10px] text-muted-foreground">{label}</p>
                <div className="space-y-1">
                  <div
                    className="h-8 rounded-md"
                    style={{
                      background:
                        i === 0
                          ? "linear-gradient(135deg,#fed7aa,#fff7ed)"
                          : i === 3
                            ? "linear-gradient(135deg,#dbeafe,#eff6ff)"
                            : "#f5f5f4",
                    }}
                  />
                  <div className="h-1.5 w-3/4 rounded-full bg-muted" />
                  <div className="h-1.5 w-1/2 rounded-full bg-muted" />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-3 flex items-center justify-between rounded-xl border border-border bg-background px-3 py-2 text-[11px]">
            <span className="font-medium">Theme: Ember</span>
            <span className="text-muted-foreground">Light · Live preview</span>
          </div>
        </div>
      </div>
    </div>
  )
}

function ShowcaseSection() {
  return (
    <section id="showcase" className="scroll-mt-28">
      <SectionIntro
        eyebrow="Prompt starters"
        title="Steal a prompt. Make it yours."
        description="Every card started as a sentence. Copy the prompt into the composer above — or start from a blank idea."
      />

      <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {SHOWCASE_PROMPTS.map((item) => (
          <ShowcaseCard key={item.title} item={item} />
        ))}
      </div>
    </section>
  )
}

function ShowcaseCard({ item }: { item: (typeof SHOWCASE_PROMPTS)[number] }) {
  const [copied, setCopied] = React.useState(false)

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(item.prompt)
      setCopied(true)
      window.dispatchEvent(new CustomEvent(SET_PROMPT_EVENT, { detail: item.prompt }))
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      window.dispatchEvent(new CustomEvent(SET_PROMPT_EVENT, { detail: item.prompt }))
    }
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:bg-muted/20">
      <div className="relative h-28 border-b border-border" style={{ background: `linear-gradient(145deg, ${item.accent}22, transparent 70%)` }}>
        <div className="absolute inset-0 flex items-end p-4">
          <span className="rounded-full border border-border bg-background/90 px-2.5 py-0.5 text-[10px] font-medium backdrop-blur-sm">
            {item.kind}
          </span>
        </div>
        <div
          aria-hidden
          className="absolute top-4 right-4 size-10 rounded-xl border border-white/40 shadow-sm"
          style={{ background: item.accent }}
        />
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-sm font-semibold tracking-tight">{item.title}</h3>
        <p className="mt-1.5 flex-1 text-sm leading-relaxed text-muted-foreground">{item.blurb}</p>
        <button
          type="button"
          onClick={() => void copyPrompt()}
          className="mt-4 inline-flex h-9 items-center justify-center gap-2 rounded-full border border-border bg-background px-3 text-xs font-medium transition-colors hover:bg-muted"
        >
          {copied ? <CheckIcon className="size-3.5 text-emerald-600" /> : <CopyIcon className="size-3.5" />}
          {copied ? "Copied" : "Copy prompt"}
        </button>
      </div>
    </article>
  )
}

function FeatureBento() {
  return (
    <section id="features" className="scroll-mt-28">
      <SectionIntro
        eyebrow="Studio"
        title="Everything you need after the first prompt."
        description="Canvas, themes, live preview, websites, backend, and export — designed as one editorial workspace."
      />

      <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((feature) => {
          const Icon = feature.icon
          return (
            <article
              key={feature.title}
              className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card"
            >
              <div className="border-b border-border bg-muted/25 p-4">
                <FeatureVisual kind={feature.visual} />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <div className="mb-3 flex size-8 items-center justify-center rounded-lg border border-border bg-background">
                  <Icon className="size-4 text-foreground" />
                </div>
                <h3 className="text-base font-semibold tracking-tight">{feature.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{feature.body}</p>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}

function FeatureVisual({ kind }: { kind: (typeof FEATURES)[number]["visual"] }) {
  if (kind === "canvas") {
    return (
      <div className="grid grid-cols-4 gap-1.5">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="rounded-lg border border-border bg-background p-1.5">
            <div className="h-10 rounded-md bg-muted" />
            <div className="mt-1 h-1 rounded-full bg-muted" />
          </div>
        ))}
      </div>
    )
  }
  if (kind === "themes") {
    const packs = [
      ["#ea580c", "#16a34a", "#fff"],
      ["#0a0a0a", "#f97316", "#22c55e"],
      ["#16a34a", "#f97316", "#fff"],
      ["#db2777", "#7c3aed", "#3b82f6"],
      ["#2563eb", "#f97316", "#fff"],
    ]
    return (
      <div className="flex flex-wrap gap-2">
        {packs.map((colors, i) => (
          <div key={i} className="flex items-center gap-1 rounded-full border border-border bg-background px-2 py-1.5">
            {colors.map((c) => (
              <span key={c + i} className="size-2.5 rounded-full border border-black/10" style={{ background: c }} />
            ))}
          </div>
        ))}
      </div>
    )
  }
  if (kind === "preview") {
    return (
      <div className="flex items-center justify-center gap-4">
        <div className="w-16 rounded-[1rem] border border-foreground/20 bg-foreground p-1">
          <div className="h-24 rounded-[0.75rem] bg-background p-1.5">
            <div className="h-8 rounded-md bg-orange-100" />
            <div className="mt-1.5 space-y-1">
              <div className="h-1.5 rounded-full bg-muted" />
              <div className="h-1.5 w-2/3 rounded-full bg-muted" />
            </div>
            <div className="mt-2 h-5 rounded-full bg-orange-500" />
          </div>
        </div>
        <div className="flex size-14 items-center justify-center rounded-xl border border-border bg-background">
          <QrCodeIcon className="size-7 text-foreground/80" />
        </div>
      </div>
    )
  }
  if (kind === "website") {
    return (
      <div className="rounded-xl border border-border bg-background p-3">
        <div className="h-4 w-1/3 rounded bg-foreground/90" />
        <div className="mt-2 h-2 w-2/3 rounded bg-muted" />
        <div className="mt-3 grid grid-cols-3 gap-2">
          <div className="h-8 rounded-md bg-muted" />
          <div className="h-8 rounded-md bg-muted" />
          <div className="h-8 rounded-md bg-muted" />
        </div>
      </div>
    )
  }
  if (kind === "backend") {
    return (
      <div className="flex flex-wrap gap-2">
        {["AI", "Backend", "Powers", "Ops", "Export", "Publish"].map((label) => (
          <span key={label} className="rounded-md border border-border bg-background px-2.5 py-1 text-[11px] font-medium">
            {label}
          </span>
        ))}
      </div>
    )
  }
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-[#0b1020] p-3 font-mono text-[10px] leading-relaxed text-emerald-300/90">
      <p>{`// NibbleApp.tsx`}</p>
      <p className="text-sky-300/90">{`export function SignIn() {`}</p>
      <p className="pl-3 text-amber-200/90">{`return <Screen theme="ember" />`}</p>
      <p className="text-sky-300/90">{`}`}</p>
    </div>
  )
}

function LandingPricing() {
  const { openSignIn } = useSignInDialog()
  const { user } = useAuth()

  return (
    <section id="pricing" className="scroll-mt-28">
      <SectionIntro
        eyebrow="Pricing"
        title="Simple monthly plans in USD."
        description="Starter, Pro, and Agency include monthly AI credits. Start free, then upgrade when you need more projects, exports, and usage."
      />

      <div className="mx-auto mt-12 grid max-w-5xl items-stretch gap-4 md:grid-cols-3">
        {MONTHLY_PLANS.map((plan) => (
          <article
            key={plan.name}
            className={cn(
              "relative flex flex-col rounded-2xl border p-6",
              plan.featured
                ? "border-foreground bg-foreground text-background shadow-lg shadow-black/10"
                : "border-border bg-card"
            )}
          >
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-lg font-semibold tracking-tight">{plan.name}</h3>
              {plan.badge ? (
                <span
                  className={cn(
                    "rounded-full px-2.5 py-0.5 text-[10px] font-semibold tracking-wide uppercase",
                    plan.featured ? "bg-background/15 text-background" : "bg-muted text-muted-foreground"
                  )}
                >
                  {plan.badge}
                </span>
              ) : null}
            </div>
            <p className={cn("mt-1 text-sm", plan.featured ? "text-background/75" : "text-muted-foreground")}>
              {plan.tagline}
            </p>
            <p className="mt-5 flex items-baseline gap-1.5">
              <span className="text-4xl font-semibold tracking-tight">{plan.price}</span>
              <span className={cn("text-sm", plan.featured ? "text-background/70" : "text-muted-foreground")}>
                {plan.period}
              </span>
            </p>

            <button
              type="button"
              onClick={() => {
                const intent = { kind: "upgrade" as const, plan: plan.id }
                if (user) {
                  void startCheckoutIntent(intent)
                  return
                }
                saveCheckoutIntent(intent)
                openSignIn("sign-up", {
                  reason: `Create an account to subscribe to ${plan.name}.`,
                  onSuccess: () => {
                    window.location.assign(checkoutIntentPath(intent))
                  },
                  onSocialRedirect: () => saveCheckoutIntent(intent),
                })
              }}
              className={cn(
                "mt-6 inline-flex h-11 items-center justify-center rounded-full px-5 text-sm font-semibold transition-transform hover:scale-[1.02]",
                plan.featured ? "bg-background text-foreground" : "bg-foreground text-background"
              )}
            >
              Get {plan.name}
            </button>

            <ul className="mt-6 space-y-2.5">
              {plan.features.map((item) => (
                <li key={item} className="flex gap-2.5 text-sm">
                  <span
                    className={cn(
                      "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full",
                      plan.featured ? "bg-background/15" : "border border-border bg-background"
                    )}
                  >
                    <CheckIcon className={cn("size-3", plan.featured ? "text-background" : "text-emerald-600")} />
                  </span>
                  <span className={plan.featured ? "text-background/95" : undefined}>{item}</span>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Compare Free, monthly plans, and optional credit top-ups on the{" "}
        <Link href="/pricing" className="font-medium text-foreground underline-offset-4 hover:underline">
          pricing page
        </Link>
        .
      </p>
    </section>
  )
}

function LandingFaq() {
  return (
    <section id="faq" className="scroll-mt-28">
      <SectionIntro eyebrow="FAQ" title="A few things you might be wondering." />
      <Accordion className="mx-auto mt-8 max-w-2xl border-t border-border">
        {FAQ_ITEMS.map(({ id, question, answer }) => (
          <AccordionItem key={id} value={id} className="border-border">
            <AccordionTrigger className="py-4 text-base hover:no-underline">{question}</AccordionTrigger>
            <AccordionContent className="pb-4 text-sm leading-relaxed text-muted-foreground">
              {answer}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  )
}

export function ClosingCta() {
  return (
    <section className="rounded-2xl border border-border bg-card px-6 py-14 text-center sm:px-12 sm:py-16">
      <div className="mx-auto max-w-2xl">
        <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-5xl sm:leading-[1.08]">
          Prompt it. Preview it. Publish it.
        </h2>
        <p className="mt-4 text-base text-pretty text-muted-foreground sm:text-lg">
          Multi-screen mobile apps, Light & Dark themes, live phone preview, cloud backend, and a built-in AI website
          builder — in one studio.
        </p>
        <a
          href="#composer"
          className="mt-8 inline-flex h-11 items-center justify-center rounded-full bg-foreground px-6 text-sm font-semibold text-background transition-transform hover:scale-[1.02]"
        >
          Start building
        </a>
      </div>
    </section>
  )
}
