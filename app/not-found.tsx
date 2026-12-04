import type { Metadata } from "next"
import { Config } from "@/config"

import { NotFound } from "@/components/not-found"

export function generateMetadata(): Metadata {
  return {
    metadataBase: new URL(Config.contact.website),
    title: "Page not found",
    description:
      "This page does not exist. Check the URL or go back to the home page.",
    openGraph: {
      images: [
        {
          url: new URL("/not-found.webp", Config.contact.website),
          width: 800,
          height: 600,
          alt: Config.title,
        },
      ],
    },
  }
}

export default function Page() {
  return <NotFound />
}
