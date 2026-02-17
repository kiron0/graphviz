import { ThemeProvider } from "@/providers/theme-provider"
import { Analytics } from "@vercel/analytics/next"

import { InstallAppPrompt } from "@/components/install-app-prompt"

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
      <InstallAppPrompt />
      <Analytics />
    </ThemeProvider>
  )
}
