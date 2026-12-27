"use client"

import * as React from "react"
import { Loader2Icon } from "lucide-react"

import { useAuth } from "@/lib/auth-client"
import {
  checkoutIntentFromSearch,
  clearCheckoutIntent,
  readCheckoutIntent,
  startCheckoutIntent,
  type CheckoutIntent,
} from "@/lib/checkout-intent"

export function ResumeCheckout({ plan, topup }: { plan?: string; topup?: string }) {
  const { user, isPending } = useAuth()
  const [error, setError] = React.useState<string | null>(null)
  const started = React.useRef(false)

  const intent = React.useMemo<CheckoutIntent | null>(
    () => checkoutIntentFromSearch(plan, topup) ?? null,
    [plan, topup]
  )

  React.useEffect(() => {
    if (isPending || !user || started.current) return
    const next = intent ?? readCheckoutIntent()
    if (!next) return
    started.current = true
    void startCheckoutIntent(next).then((message) => {
      if (!message) return
      started.current = false
      setError(message)
      clearCheckoutIntent()
    })
  }, [intent, isPending, user])

  if (error) {
    return (
      <div className="mb-6">
        <p role="alert" className="mx-auto w-fit rounded-full bg-destructive/10 px-4 py-2 text-sm text-destructive">
          {error}
        </p>
      </div>
    )
  }

  if (!user || !intent) return null

  return (
    <div className="mb-6">
      <p role="status" className="mx-auto flex w-fit items-center gap-2 rounded-full bg-brand/10 px-4 py-2 text-sm font-medium text-brand-dark">
        <Loader2Icon className="size-4 animate-spin" />
        Continuing to checkout…
      </p>
    </div>
  )
}
