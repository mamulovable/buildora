import type { AppBuildFormat } from "@/lib/publish-protocol"

export type LtdFeatures = {
  canvas: boolean
  themes: boolean
  preview: boolean
  codeView: boolean
  localStorage: boolean
  cloudBackend: boolean
  customDomain: boolean
  powers: boolean
  codeExport: boolean
  githubPush: boolean
  appPublish: boolean
  ops: boolean
  priorityBuilds: boolean
  byok: boolean
  commercialRights: boolean
}

export const LTD_FEATURE_KEYS = [
  "canvas",
  "themes",
  "preview",
  "codeView",
  "localStorage",
  "cloudBackend",
  "customDomain",
  "powers",
  "codeExport",
  "githubPush",
  "appPublish",
  "ops",
  "priorityBuilds",
  "byok",
  "commercialRights",
] as const
export type LtdFeature = (typeof LTD_FEATURE_KEYS)[number]

export const LTD_FEATURE_LABELS: Record<LtdFeature, string> = {
  canvas: "Multi-screen visual canvas",
  themes: "Light & Dark themes",
  preview: "Live phone & QR preview",
  codeView: "Code view",
  localStorage: "Local storage",
  cloudBackend: "Cloud Backend (auth, database, storage)",
  customDomain: "Custom domain publishing",
  powers: "Powers",
  codeExport: "Code Export (Expo ZIP)",
  githubPush: "GitHub push",
  appPublish: "App Publish (Android & iOS)",
  ops: "Ops tools",
  priorityBuilds: "Priority builds",
  byok: "Bring Your Own API Key",
  commercialRights: "Commercial / client rights",
}

export const LTD_ENTITLEMENTS = ["starter", "pro", "agency"] as const
export type LtdEntitlement = (typeof LTD_ENTITLEMENTS)[number]

export type LtdSessionPlan = {
  id: string
  slug: string
  name: string
  priceUsd: number
  entitlement: LtdEntitlement
  maxProjects: number
  maxScreens: number
  monthlyCredits: number
  features: LtdFeatures
  nativeFormats: AppBuildFormat[]
}
