import Image from "next/image"

export function HeroWorkspaceMockup() {
  return (
    <div className="relative mx-auto mt-14 w-full max-w-5xl sm:mt-16">
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-[0_24px_60px_-40px_rgba(15,23,42,0.35)]">
        <div className="flex items-center gap-2 border-b border-border bg-muted/40 px-4 py-2.5">
          <span className="size-2.5 rounded-full bg-[#ff5f57]" />
          <span className="size-2.5 rounded-full bg-[#febc2e]" />
          <span className="size-2.5 rounded-full bg-[#28c840]" />
          <span className="ml-2 truncate rounded-md border border-border bg-background px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
            builddora.app / Sageleaf
          </span>
          <span className="ml-auto hidden items-center gap-1.5 rounded-full border border-border bg-background px-2.5 py-0.5 text-[10px] font-medium text-muted-foreground sm:inline-flex">
            <span className="size-1.5 rounded-full bg-emerald-500" />
            Ready · iOS & Android
          </span>
        </div>
        <Image
          src="/hero-workspace.png"
          alt="BuildDora workspace for Sageleaf: AI chat, multi-screen canvas with App Theme picker, and live iPhone App Preview"
          width={1310}
          height={637}
          priority
          quality={92}
          sizes="(max-width: 640px) 100vw, (max-width: 1280px) 92vw, 1310px"
          className="block h-auto w-full"
        />
      </div>
      <p className="mt-4 text-center text-xs text-muted-foreground sm:text-sm">
        Multi-screen canvas, Light & Dark themes, and live phone preview — websites in the same workspace.
      </p>
    </div>
  )
}
