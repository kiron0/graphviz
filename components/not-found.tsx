import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { NotFoundIllustration } from "@/components/not-found-illustration"

export function NotFound() {
  return (
    <main className="flex min-h-dvh items-center justify-center px-6">
      <div className="flex flex-col items-center justify-center">
        <NotFoundIllustration className="max-w-[480px]" />
        <h1 className="mt-6 text-center text-2xl font-medium tracking-[-0.01em]">
          Page not found
        </h1>
        <p className="text-subtle mt-2 text-center">
          Check the URL, or head back to the home page.
        </p>
        <Link href="/" className={buttonVariants({ className: "mt-6" })}>
          <ArrowLeft />
          Go home
        </Link>
      </div>
    </main>
  )
}
