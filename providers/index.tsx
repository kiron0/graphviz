import { ThemeProvider } from "@/providers/theme-provider"
import { Analytics } from "@vercel/analytics/next"
import NextTopLoader from "nextjs-toploader"

export function Providers({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="light"
      enableSystem={false}
      disableTransitionOnChange
    >
      <main>{children}</main>
      <NextTopLoader showForHashAnchor={false} />
      <Analytics />
    </ThemeProvider>
  )
}
