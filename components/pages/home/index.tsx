"use client"

import { InstallAppPrompt } from "@/components/install-app-prompt"
import { CTA } from "@/components/pages/home/cta"
import { DemoArea } from "@/components/pages/home/demo-area"
import { FeaturesSection } from "@/components/pages/home/features-section"
import { Footer } from "@/components/pages/home/footer"
import { Hero } from "@/components/pages/home/hero"
import { Navbar } from "@/components/pages/home/navbar"
import { ScrollToTop } from "@/components/pages/home/scroll-to-top"
import { ToolbarPreview } from "@/components/pages/home/toolbar-preview"

export function Home() {
  return (
    <div className="bg-background min-h-dvh">
      <Navbar />
      <main>
        <Hero />
        <ToolbarPreview />
        <FeaturesSection />
        <DemoArea />
        <CTA />
      </main>
      <Footer />
      <InstallAppPrompt />
      <ScrollToTop />
    </div>
  )
}
