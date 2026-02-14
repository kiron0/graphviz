import type { Metadata } from "next"
import { Space_Grotesk } from "next/font/google"
import { Providers } from "@/providers"

import { cn } from "@/lib/utils"

import "@/styles/globals.css"

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
})

export const metadata: Metadata = {
  title: "Graph Editor",
  description:
    "Interactive graph editor with force-directed layout, drawing, editing, and configuration tools",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={cn(spaceGrotesk.className, "antialiased")}>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
