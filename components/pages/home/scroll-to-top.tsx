"use client"

import * as React from "react"
import { ArrowUp } from "lucide-react"

import { cn } from "@/lib/utils"

export function ScrollToTop() {
  const [isVisible, setIsVisible] = React.useState(false)

  React.useEffect(() => {
    const toggleVisibility = () => {
      const footer = document.querySelector("footer")
      const footerInView = footer
        ? footer.getBoundingClientRect().top < window.innerHeight
        : false
      setIsVisible(window.scrollY > 600 && !footerInView)
    }
    toggleVisibility()
    window.addEventListener("scroll", toggleVisibility, { passive: true })
    return () => window.removeEventListener("scroll", toggleVisibility)
  }, [])

  return (
    <button
      type="button"
      aria-label="Back to top"
      tabIndex={isVisible ? 0 : -1}
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className={cn(
        "border-border bg-popover text-subtle hover:text-foreground hover:bg-accent focus-visible:ring-ring/50 fixed right-6 bottom-6 z-40 flex size-10 items-center justify-center rounded-lg border shadow-[0_8px_24px_rgb(0_0_0/0.08)] transition-[opacity,transform,background-color,color] duration-200 outline-none focus-visible:ring-[3px]",
        isVisible
          ? "translate-y-0 opacity-100"
          : "pointer-events-none translate-y-2 opacity-0"
      )}
    >
      <ArrowUp className="size-4" />
    </button>
  )
}
