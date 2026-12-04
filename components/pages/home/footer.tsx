import Link from "next/link"
import { Config } from "@/config"

import { Logo } from "@/components/logo"

export function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="border-border bg-muted/40 border-t">
      <div className="text-muted-foreground mx-auto flex w-full max-w-6xl flex-col gap-6 px-6 py-10 text-sm md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-1">
          <Logo className="text-foreground" />
          <p>{Config.tagLine}</p>
        </div>
        <div className="flex flex-col gap-3 md:items-end">
          <nav className="flex flex-wrap gap-x-5 gap-y-2">
            <Link
              href="/editor"
              className="hover:text-foreground transition-colors"
            >
              Editor
            </Link>
            <a
              href={Config.contact.github}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-foreground transition-colors"
            >
              GitHub
            </a>
            <a
              href={Config.contact.website}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-foreground transition-colors"
            >
              {Config.contact.name}
            </a>
          </nav>
          <p className="font-mono text-xs tabular-nums">
            © {year} {Config.title}
          </p>
        </div>
      </div>
    </footer>
  )
}
