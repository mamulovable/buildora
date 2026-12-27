import { CREDIT_COST_MARKUP, NGN_PER_USD, creditsFromProviderUsd } from "@/lib/plans"

export { NGN_PER_USD }

export type ModelTokenPrice = { input: number; output: number; cachedInput?: number }

/** Model id → USD per 1 million input, cached input, and output tokens. */
export type ModelPriceBook = Record<string, ModelTokenPrice>

export type ModelTokenUsage = {
  model: string
  inputTokens: number
  outputTokens: number
  cachedInputTokens?: number
}

/**
 * Official DeepSeek API peak rates for deepseek-v4.1-flash-1214.
 * Off-peak is half; third-party routers can be lower. Settlement uses peak so
 * credits never undercharge relative to the published DeepSeek list.
 */
export const DEEPSEEK_V41_FLASH_1214_PRICE: ModelTokenPrice = {
  input: 0.3,
  cachedInput: 0.006,
  output: 1.2,
}

const DEEPSEEK_V41_FLASH_1214_IDS = [
  "deepseek-v4.1-flash-1214",
  "deepseek/deepseek-v4.1-flash-1214",
  "cloudhike/deepseek-v4.1-flash-1214",
  "openrouter/deepseek-v4.1-flash-1214",
] as const

/** Built-in prices used when admin has not saved a row for that model id. */
export const BUILTIN_MODEL_PRICES: ModelPriceBook = Object.fromEntries(
  DEEPSEEK_V41_FLASH_1214_IDS.map((id) => [id, DEEPSEEK_V41_FLASH_1214_PRICE])
)

function normalizeModelId(model: string) {
  return model.trim().toLowerCase()
}

function lookupPrice(model: string, prices: ModelPriceBook): ModelTokenPrice | undefined {
  if (prices[model]) return prices[model]
  const normalized = normalizeModelId(model)
  if (prices[normalized]) return prices[normalized]
  for (const [id, price] of Object.entries(prices)) {
    if (normalizeModelId(id) === normalized) return price
  }
  const slash = normalized.lastIndexOf("/")
  if (slash >= 0) {
    const bare = normalized.slice(slash + 1)
    if (prices[bare]) return prices[bare]
    for (const [id, price] of Object.entries(prices)) {
      if (normalizeModelId(id) === bare) return price
    }
  }
  return undefined
}

export function priceFor(model: string, prices: ModelPriceBook, fallback: ModelTokenPrice): ModelTokenPrice {
  return lookupPrice(model, prices) ?? lookupPrice(model, BUILTIN_MODEL_PRICES) ?? fallback
}

/** Merge built-in model prices under any admin-saved book. Admin rows win, but keep a built-in cached rate when admin omitted one. */
export function withBuiltinModelPrices(prices: ModelPriceBook): ModelPriceBook {
  const merged: ModelPriceBook = { ...BUILTIN_MODEL_PRICES }
  for (const [id, price] of Object.entries(prices)) {
    const builtin = lookupPrice(id, BUILTIN_MODEL_PRICES)
    merged[id] = {
      ...price,
      ...(price.cachedInput == null && builtin?.cachedInput != null ? { cachedInput: builtin.cachedInput } : {}),
    }
  }
  return merged
}

function uncachedInputTokens(row: ModelTokenUsage) {
  const cached = Math.max(0, Math.min(row.inputTokens, row.cachedInputTokens ?? 0))
  return { uncached: Math.max(0, row.inputTokens - cached), cached }
}

/** Provider USD from each model's tokens and price book. */
export function providerCostFromModels(
  byModel: ModelTokenUsage[],
  prices: ModelPriceBook,
  fallback: ModelTokenPrice = { input: 0, output: 0 }
) {
  let build = 0
  for (const row of byModel) {
    const price = priceFor(row.model, prices, fallback)
    const { uncached, cached } = uncachedInputTokens(row)
    const cachedRate = price.cachedInput ?? price.input
    build +=
      (uncached / 1_000_000) * price.input +
      (cached / 1_000_000) * cachedRate +
      (row.outputTokens / 1_000_000) * price.output
  }
  return build
}

/** Build cost from each model's own tokens and price, then app cost at the credit markup. */
export function appBuildCostFromModels(
  byModel: ModelTokenUsage[],
  prices: ModelPriceBook,
  fallback: ModelTokenPrice = { input: 0, output: 0 }
) {
  const build = providerCostFromModels(byModel, prices, fallback)
  const app = build * CREDIT_COST_MARKUP
  return { build, app, appNgn: app * NGN_PER_USD }
}

/** User-facing credits for logged model usage (ceil, never undercharge). */
export function creditsFromModelUsage(
  byModel: ModelTokenUsage[],
  prices: ModelPriceBook,
  fallback: ModelTokenPrice = { input: 0, output: 0 }
) {
  return creditsFromProviderUsd(providerCostFromModels(byModel, prices, fallback))
}

/** Flat-rate helper when tokens are not split by model. Prefer appBuildCostFromModels. */
export function appBuildCost(
  inputTokens: number,
  outputTokens: number,
  inputPricePerMillion: number,
  outputPricePerMillion: number
) {
  return appBuildCostFromModels(
    [{ model: "_", inputTokens, outputTokens }],
    {},
    { input: inputPricePerMillion, output: outputPricePerMillion }
  )
}

/** USD with enough decimals that a small build does not round to $0.00. */
export function formatUsd(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 4,
  }).format(amount)
}

/** App cost in naira at the fixed admin rate. */
export function formatNgn(amountUsd: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amountUsd * NGN_PER_USD)
}
