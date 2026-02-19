import { ThemeProvider } from "@/providers/theme-provider"
import { Analytics } from "@vercel/analytics/next"

export function Providers({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="light"
      disableTransitionOnChange
    >
      <main>{children}</main>
      <Analytics />
    </ThemeProvider>
  )
}
