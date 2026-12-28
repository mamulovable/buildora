/** Public site identity used by legal pages, SEO files, and support copy. */

export const SITE_NAME = "BuildDora"
export const COMPANY_NAME = "Spendify Tech Ltd"
export const SUPPORT_EMAIL = "support@builddora.app"

export function siteUrl() {
  const fromEnv = process.env.NEXT_PUBLIC_APP_URL?.trim()
  if (fromEnv) {
    try {
      return new URL(fromEnv).origin
    } catch {
      // Fall through to the production default.
    }
  }
  return "https://builddora.vercel.app"
}
