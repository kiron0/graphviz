import type { Metadata } from "next"
import { Config } from "@/config"

import { NotFound } from "@/components/not-found"

export function generateMetadata(): Metadata {
  return {
    metadataBase: new URL(Config.contact.website),
    title: `Not Found | ${Config.title}`,
    description:
      "Hey, this page does not exist. Please check the URL and try again. If you think this is a mistake, please let me know.",
    openGraph: {
      images: [
        {
          url: new URL("/assets/not-found.webp", Config.contact.website),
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
