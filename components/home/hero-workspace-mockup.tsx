import Image from "next/image"

export function HeroWorkspaceMockup() {
  return (
    <div className="relative mx-auto mt-16 w-full max-w-5xl sm:mt-20">
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-8 rounded-[3rem] bg-linear-to-br from-brand/15 via-transparent to-transparent opacity-80 blur-3xl"
      />
      <div className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-[0_24px_60px_-40px_rgba(15,23,42,0.35)]">
        <div className="flex items-center gap-2 border-b border-border bg-muted/40 px-4 py-3">
          <span className="size-2.5 rounded-full bg-[#ff5f57]" />
          <span className="size-2.5 rounded-full bg-[#febc2e]" />
          <span className="size-2.5 rounded-full bg-[#28c840]" />
          <span className="ml-3 truncate rounded-md border border-border bg-background px-3 py-0.5 text-[11px] font-medium text-muted-foreground">
            builddora.app / workspace
          </span>
        </div>
        <Image
          src="/marketing/workspace-plantopedia.jpg"
          alt="BuildDora workspace showing AI chat, a multi-screen app canvas, and a live phone preview"
          width={1940}
          height={942}
          priority
          sizes="(max-width: 1024px) 100vw, 1024px"
          className="block h-auto w-full"
        />
      </div>
    </div>
  )
}
