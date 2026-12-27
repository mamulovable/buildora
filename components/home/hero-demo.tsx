"use client"

import * as React from "react"
import { CheckIcon, CodeIcon, QrCodeIcon, SmartphoneIcon } from "lucide-react"

import { cn } from "@/lib/utils"

type ThemeId = "ember" | "midnight" | "harbor"

const THEMES: Record<
  ThemeId,
  {
    label: string
    mode: "Light" | "Dark"
    swatches: [string, string, string]
    primary: string
    surface: string
    text: string
    muted: string
    border: string
    soft: string
  }
> = {
  ember: {
    label: "Ember",
    mode: "Light",
    swatches: ["#ea580c", "#16a34a", "#ffffff"],
    primary: "#ea580c",
    surface: "#fff7ed",
    text: "#1c1917",
    muted: "#78716c",
    border: "#fed7aa",
    soft: "#ffedd5",
  },
  midnight: {
    label: "Midnight",
    mode: "Dark",
    swatches: ["#0a0a0a", "#f97316", "#22c55e"],
    primary: "#f97316",
    surface: "#111827",
    text: "#f9fafb",
    muted: "#9ca3af",
    border: "#374151",
    soft: "#1f2937",
  },
  harbor: {
    label: "Harbor Blue",
    mode: "Light",
    swatches: ["#2563eb", "#f97316", "#ffffff"],
    primary: "#2563eb",
    surface: "#eff6ff",
    text: "#0f172a",
    muted: "#64748b",
    border: "#bfdbfe",
    soft: "#dbeafe",
  },
}

const SCREENS = [
  { id: "signin", label: "Sign In" },
  { id: "browse", label: "Browse" },
  { id: "menu", label: "Menu" },
  { id: "track", label: "Tracking" },
] as const

type ScreenId = (typeof SCREENS)[number]["id"]

export function HeroDemo() {
  const [themeId, setThemeId] = React.useState<ThemeId>("ember")
  const [activeScreen, setActiveScreen] = React.useState<ScreenId>("signin")
  const theme = THEMES[themeId]

  return (
    <div className="relative mx-auto mt-14 w-full max-w-5xl sm:mt-16">
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-[0_24px_60px_-40px_rgba(15,23,42,0.35)]">
        <div className="flex items-center gap-2 border-b border-border bg-muted/40 px-4 py-2.5">
          <span className="size-2.5 rounded-full bg-[#ff5f57]" />
          <span className="size-2.5 rounded-full bg-[#febc2e]" />
          <span className="size-2.5 rounded-full bg-[#28c840]" />
          <span className="ml-2 truncate rounded-md border border-border bg-background px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
            builddora.app / Nibble
          </span>
          <span className="ml-auto hidden items-center gap-1.5 rounded-full border border-border bg-background px-2.5 py-0.5 text-[10px] font-medium text-muted-foreground sm:inline-flex">
            <span className="size-1.5 rounded-full bg-emerald-500" />
            Ready · iOS & Android
          </span>
        </div>

        <div className="grid lg:grid-cols-[0.92fr_1.08fr]">
          <ChatPane />
          <PreviewPane
            theme={theme}
            themeId={themeId}
            activeScreen={activeScreen}
            onThemeChange={setThemeId}
            onScreenChange={setActiveScreen}
          />
        </div>
      </div>

      <p className="mt-4 text-center text-xs text-muted-foreground sm:text-sm">
        Same workspace builds mobile apps and websites — switch platform when you prompt.
      </p>
    </div>
  )
}

function ChatPane() {
  return (
    <div className="border-b border-border p-4 sm:p-5 lg:border-r lg:border-b-0">
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm font-semibold tracking-tight">BuildDora</p>
        <span className="rounded-full border border-border px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
          8 credits
        </span>
      </div>

      <div className="space-y-3">
        <div className="ml-auto max-w-[92%] rounded-2xl rounded-br-md bg-foreground px-3.5 py-2.5 text-[12px] leading-relaxed text-background">
          Build a food delivery app called Nibble with sign in, browse restaurants, menus, and live order tracking.
        </div>

        <div className="max-w-[95%] rounded-2xl rounded-tl-md border border-border bg-muted/50 px-3.5 py-2.5 text-[12px] leading-relaxed text-foreground">
          <p className="font-medium">Generated 4 screens for Nibble:</p>
          <ul className="mt-2 space-y-1.5 text-muted-foreground">
            {["Sign In", "Browse Restaurants", "Restaurant Menu", "Order Tracking"].map((item) => (
              <li key={item} className="flex items-center gap-2">
                <CheckIcon className="size-3 text-emerald-600" />
                {item}
              </li>
            ))}
          </ul>
          <p className="mt-2 text-muted-foreground">Theme pack ready — try Ember, Midnight, or Harbor Blue.</p>
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-dashed border-border px-3 py-2.5 text-[11px] text-muted-foreground">
        Ask for changes… e.g. Add a settings screen
      </div>
    </div>
  )
}

function PreviewPane({
  theme,
  themeId,
  activeScreen,
  onThemeChange,
  onScreenChange,
}: {
  theme: (typeof THEMES)[ThemeId]
  themeId: ThemeId
  activeScreen: ScreenId
  onThemeChange: (id: ThemeId) => void
  onScreenChange: (id: ScreenId) => void
}) {
  return (
    <div className="bg-muted/20 p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 rounded-full border border-border bg-background p-1">
          {(Object.keys(THEMES) as ThemeId[]).map((id) => {
            const option = THEMES[id]
            const selected = id === themeId
            return (
              <button
                key={id}
                type="button"
                onClick={() => onThemeChange(id)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors",
                  selected ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
                )}
                aria-pressed={selected}
              >
                <span className="flex gap-0.5" aria-hidden>
                  {option.swatches.map((color) => (
                    <span key={color} className="size-2 rounded-full border border-black/10" style={{ background: color }} />
                  ))}
                </span>
                <span className="hidden sm:inline">{option.label}</span>
              </button>
            )
          })}
        </div>

        <div className="flex items-center gap-1.5 text-[10px] font-medium text-muted-foreground">
          <span className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-2 py-1">
            <SmartphoneIcon className="size-3" />
            App Preview
          </span>
          <span className="inline-flex items-center gap-1 rounded-md border border-transparent px-2 py-1">
            <CodeIcon className="size-3" />
            Code
          </span>
          <span className="inline-flex items-center gap-1 rounded-md border border-transparent px-2 py-1">
            <QrCodeIcon className="size-3" />
            QR
          </span>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-start">
        <div className="grid grid-cols-2 gap-2 sm:gap-3">
          {SCREENS.map((screen) => (
            <button
              key={screen.id}
              type="button"
              onClick={() => onScreenChange(screen.id)}
              className={cn(
                "rounded-xl border p-2 text-left transition-all",
                activeScreen === screen.id
                  ? "border-foreground/30 bg-background shadow-sm"
                  : "border-border/80 bg-background/70 hover:border-border hover:bg-background"
              )}
            >
              <p className="mb-1.5 px-0.5 text-[10px] font-medium text-muted-foreground">{screen.label}</p>
              <MiniPhone theme={theme} screen={screen.id} compact />
            </button>
          ))}
        </div>

        <div className="mx-auto w-[148px] shrink-0 sm:mx-0">
          <div className="mb-2 flex items-center justify-between px-1">
            <p className="text-[11px] font-medium text-muted-foreground">Live phone</p>
            <span className="text-[10px] text-muted-foreground">
              {theme.label} · {theme.mode}
            </span>
          </div>
          <MiniPhone theme={theme} screen={activeScreen} />
        </div>
      </div>
    </div>
  )
}

function MiniPhone({
  theme,
  screen,
  compact = false,
}: {
  theme: (typeof THEMES)[ThemeId]
  screen: ScreenId
  compact?: boolean
}) {
  return (
    <div
      className={cn(
        "overflow-hidden border shadow-sm transition-[background,color,border-color] duration-300",
        compact ? "rounded-lg" : "rounded-[1.35rem] border-foreground/15 bg-foreground p-1.5"
      )}
      style={compact ? { borderColor: theme.border, background: theme.surface } : undefined}
    >
      <div
        className={cn("overflow-hidden", compact ? "rounded-md" : "rounded-[1.05rem]")}
        style={{ background: theme.surface, color: theme.text }}
      >
        {!compact && (
          <div className="mx-auto mt-1.5 h-1 w-8 rounded-full" style={{ background: theme.border }} />
        )}
        <div className={cn(compact ? "p-1.5" : "space-y-2 p-2.5 pt-2")}>
          <ScreenContent theme={theme} screen={screen} compact={compact} />
        </div>
      </div>
    </div>
  )
}

function ScreenContent({
  theme,
  screen,
  compact,
}: {
  theme: (typeof THEMES)[ThemeId]
  screen: ScreenId
  compact: boolean
}) {
  const bar = compact ? "h-1" : "h-1.5"
  const block = compact ? "h-6" : "h-10"

  if (screen === "signin") {
    return (
      <>
        <div className={cn(block, "rounded-md")} style={{ background: `linear-gradient(135deg, ${theme.primary}33, ${theme.soft})` }} />
        <div className={cn("mt-1.5 space-y-1", !compact && "mt-2 space-y-1.5")}>
          <div className={cn(bar, "w-2/3 rounded-full")} style={{ background: theme.border }} />
          <div className={cn(compact ? "h-4" : "h-6", "rounded-md border")} style={{ borderColor: theme.border, background: theme.soft }} />
          <div className={cn(compact ? "h-4" : "h-6", "rounded-md border")} style={{ borderColor: theme.border, background: theme.soft }} />
          <div className={cn(compact ? "h-5" : "h-7", "rounded-full")} style={{ background: theme.primary }} />
        </div>
      </>
    )
  }

  if (screen === "browse") {
    return (
      <>
        <div className={cn(compact ? "h-4" : "h-6", "rounded-md border")} style={{ borderColor: theme.border, background: theme.soft }} />
        <p className={cn("mt-1 font-semibold", compact ? "text-[8px]" : "text-[10px]")} style={{ color: theme.text }}>
          Nearby restaurants
        </p>
        <div className="mt-1 grid grid-cols-2 gap-1">
          {[0, 1].map((i) => (
            <div key={i} className={cn(compact ? "h-8" : "h-12", "rounded-md")} style={{ background: theme.soft, border: `1px solid ${theme.border}` }} />
          ))}
        </div>
        <div className={cn("mt-1.5 flex justify-around rounded-md border py-1", compact && "py-0.5")} style={{ borderColor: theme.border }}>
          {[0, 1, 2].map((i) => (
            <span key={i} className={cn(compact ? "size-1.5" : "size-2", "rounded-full")} style={{ background: i === 0 ? theme.primary : theme.border }} />
          ))}
        </div>
      </>
    )
  }

  if (screen === "menu") {
    return (
      <>
        <div className={cn(block, "rounded-md")} style={{ background: `linear-gradient(120deg, ${theme.primary}40, ${theme.soft})` }} />
        <p className={cn("mt-1 font-semibold", compact ? "text-[8px]" : "text-[10px]")}>Mama Cass Kitchen</p>
        <div className="mt-1 space-y-1">
          {[0, 1, 2].map((i) => (
            <div key={i} className={cn("flex items-center gap-1 rounded-md border p-1", compact && "p-0.5")} style={{ borderColor: theme.border }}>
              <span className={cn(compact ? "size-3" : "size-5", "rounded")} style={{ background: theme.soft }} />
              <span className={cn("flex-1 rounded-full", bar)} style={{ background: theme.border }} />
            </div>
          ))}
        </div>
      </>
    )
  }

  return (
    <>
      <div className={cn(block, "rounded-md relative overflow-hidden")} style={{ background: theme.soft }}>
        <div
          className="absolute inset-[18%] rounded-full border-2 border-dashed"
          style={{ borderColor: theme.primary }}
        />
        <div className="absolute top-1/2 left-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: theme.primary }} />
      </div>
      <div className="mt-1.5 space-y-1">
        <div className={cn(bar, "w-full rounded-full")} style={{ background: theme.border }} />
        <div className={cn(bar, "w-1/2 rounded-full")} style={{ background: theme.primary }} />
        <p className={cn(compact ? "text-[7px]" : "text-[9px]")} style={{ color: theme.muted }}>
          Out for delivery
        </p>
      </div>
    </>
  )
}
