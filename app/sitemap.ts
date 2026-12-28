import type { MetadataRoute } from "next"

import { siteUrl } from "@/lib/site"

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = siteUrl()
  const lastModified = new Date()
  return [
    { url: origin, lastModified, changeFrequency: "weekly", priority: 1 },
    { url: `${origin}/pricing`, lastModified, changeFrequency: "weekly", priority: 0.9 },
    { url: `${origin}/redeem`, lastModified, changeFrequency: "monthly", priority: 0.7 },
    { url: `${origin}/support`, lastModified, changeFrequency: "monthly", priority: 0.6 },
    { url: `${origin}/privacy`, lastModified, changeFrequency: "yearly", priority: 0.4 },
    { url: `${origin}/terms`, lastModified, changeFrequency: "yearly", priority: 0.4 },
  ]
}
