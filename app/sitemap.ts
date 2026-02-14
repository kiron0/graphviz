import type { MetadataRoute } from "next"
import { Config } from "@/config"

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    {
      url: Config.contact.website as string,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 1,
    },
  ]

  return routes
}
