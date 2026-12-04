import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import { Config } from "@/config"
import { Providers } from "@/providers"

import { cn } from "@/lib/utils"

import "@/styles/globals.css"

const geistSans = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
})

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
})

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: {
      template: `%s | ${Config.title}`,
      absolute: `${Config.title} - ${Config.tagLine}`,
    },
    description: Config.description,
    metadataBase: new URL(Config.contact.website),
    keywords: Config.keywords.join(", "),
    authors: [{ name: Config.contact.name }],
    creator: Config.contact.name,
    publisher: Config.contact.name,
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    openGraph: {
      type: "website",
      locale: "en_GB",
      url: Config.contact.website,
      title: Config.title,
      description: Config.description,
      siteName: Config.title,
      images: [
        {
          url: new URL(Config.ogImage, Config.contact.website),
          width: 1200,
          height: 630,
          alt: Config.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: Config.title,
      description: Config.description,
      images: [new URL(Config.ogImage, Config.contact.website)],
    },
    alternates: {
      canonical: Config.contact.website,
    },
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "any" },
        { url: "/logo.svg", type: "image/svg+xml" },
        { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
        { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      ],
      shortcut: "/favicon.ico",
      apple: "/apple-touch-icon.png",
    },
    manifest: "/manifest.webmanifest",
    category: "technology",
    classification: "Graph Visualization Tool",
  }
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(geistSans.variable, geistMono.variable)}
    >
      <body className="font-sans antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
