"use client"

import * as React from "react"
import Link from "next/link"

import { cn } from "@/lib/utils"
import { useAnchorScroll } from "@/hooks/use-anchor-scroll"
import { buttonVariants } from "@/components/ui/button"
import { Logo } from "@/components/logo"
import { ThemeSwitcher } from "@/components/theme-switcher"

const NAV_LINKS = [
  { id: "modes", label: "Modes" },
  { id: "features", label: "Features" },
  { id: "example", label: "Example" },
]

export function Navbar() {
  const [scrolled, setScrolled] = React.useState(false)
  const { scrollToId } = useAnchorScroll()

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color] duration-200",
        scrolled
          ? "bg-background/85 border-border backdrop-blur-md"
          : "border-transparent bg-transparent"
      )}
    >
      <nav className="mx-auto flex h-14 w-full max-w-6xl items-center gap-6 px-6">
        <Link
          href="/"
          onClick={() => scrollToId("hero")}
          className="focus-visible:ring-ring/50 rounded-md outline-none focus-visible:ring-[3px]"
        >
          <Logo />
        </Link>
        <div className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              onClick={(e) => {
                e.preventDefault()
                scrollToId(link.id)
              }}
              className="text-subtle hover:text-foreground hover:bg-accent rounded-md px-2.5 py-1.5 text-sm transition-colors"
            >
              {link.label}
            </a>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-2">
          <ThemeSwitcher />
          <Link href="/editor" className={buttonVariants({ size: "sm" })}>
            Open editor
          </Link>
        </div>
      </nav>
    </header>
  )
}
