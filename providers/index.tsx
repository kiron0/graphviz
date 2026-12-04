import { Analytics } from "@/providers/analytics"
import { ThemeProvider } from "@/providers/theme-provider"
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
      {children}
      <NextTopLoader showForHashAnchor={false} showSpinner={false} />
      <Analytics />
    </ThemeProvider>
  )
}
