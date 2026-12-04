"use client"

import { Config } from "@/config"
import { Analytics as VercelAnalytics } from "@vercel/analytics/next"

export function Analytics() {
  return (
    <VercelAnalytics
      beforeSend={(event) => {
        const url = new URL(event.url)
        url.searchParams.delete(Config.keys.shareParam)
        url.hash = ""
        return { ...event, url: url.toString() }
      }}
    />
  )
}
