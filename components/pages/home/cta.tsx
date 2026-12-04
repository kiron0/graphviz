import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"

export function CTA() {
  return (
    <section className="border-border border-t">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-start gap-8 px-6 py-16 md:flex-row md:items-center md:justify-between md:py-24">
        <div>
          <h2 className="text-3xl leading-tight font-medium tracking-[-0.01em] md:text-4xl">
            Every graph starts with{" "}
            <code className="bg-muted border-border rounded-md border px-2 font-mono text-[0.85em]">
              0 1
            </code>
          </h2>
          <p className="text-subtle mt-4 max-w-md leading-relaxed">
            The editor opens with a sample graph. Clear it, or start typing.
          </p>
        </div>
        <Link
          href="/editor"
          className={buttonVariants({ size: "lg", className: "shrink-0" })}
        >
          Open the editor
          <ArrowRight />
        </Link>
      </div>
    </section>
  )
}
