import { isCheckoutPlanId, isTopupPackId, type CheckoutPlanId, type TopupPackId } from "@/lib/plans"

/** Parks a plan or top-up choice while the browser leaves for sign-in. */
export const CHECKOUT_INTENT_KEY = "builddora:checkout-intent"

export type CheckoutIntent =
  | { kind: "upgrade"; plan: CheckoutPlanId }
  | { kind: "topup"; pack: TopupPackId }

export function isCheckoutIntent(value: unknown): value is CheckoutIntent {
  if (!value || typeof value !== "object") return false
  const intent = value as { kind?: unknown; plan?: unknown; pack?: unknown }
  if (intent.kind === "upgrade") return isCheckoutPlanId(intent.plan)
  if (intent.kind === "topup") return isTopupPackId(intent.pack)
  return false
}

export function saveCheckoutIntent(intent: CheckoutIntent) {
  try {
    sessionStorage.setItem(CHECKOUT_INTENT_KEY, JSON.stringify(intent))
  } catch {
    // Private mode can block sessionStorage; email sign-in still resumes in-page.
  }
}

export function readCheckoutIntent(): CheckoutIntent | null {
  try {
    const raw = sessionStorage.getItem(CHECKOUT_INTENT_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as unknown
    return isCheckoutIntent(parsed) ? parsed : null
  } catch {
    return null
  }
}

export function clearCheckoutIntent() {
  try {
    sessionStorage.removeItem(CHECKOUT_INTENT_KEY)
  } catch {
    // Ignore storage access errors.
  }
}

export function checkoutIntentPath(intent: CheckoutIntent) {
  return intent.kind === "upgrade" ? `/billing?plan=${intent.plan}` : `/billing?topup=${intent.pack}`
}

export function checkoutIntentFromSearch(plan?: string | null, topup?: string | null): CheckoutIntent | null {
  if (isCheckoutPlanId(plan)) return { kind: "upgrade", plan }
  if (isTopupPackId(topup)) return { kind: "topup", pack: topup }
  return null
}

/** Starts Bachs checkout for a parked plan or top-up. Returns an error message on failure. */
export async function startCheckoutIntent(intent: CheckoutIntent) {
  const response = await fetch("/api/billing", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(
      intent.kind === "upgrade" ? { action: "upgrade", plan: intent.plan } : { action: "topup", topup: intent.pack }
    ),
  }).catch(() => null)
  const body = await response?.json().catch(() => null)
  if (response?.ok && typeof body?.url === "string") {
    clearCheckoutIntent()
    window.location.href = body.url
    return null
  }
  return (typeof body?.error === "string" && body.error) || "Couldn't start checkout. Check your connection and try again."
}
