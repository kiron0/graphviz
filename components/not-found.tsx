import Image from "next/image"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"

export function NotFound() {
  return (
    <main className="flex min-h-dvh items-center justify-center px-6">
      <div className="flex flex-col items-center justify-center">
        <Image
          src="/not-found.webp"
          alt=""
          width={563}
          height={450}
          className="w-full max-w-96 select-none"
          priority={true}
          draggable={false}
        />
        <h1 className="mt-4 text-center text-2xl font-medium tracking-[-0.02em]">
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
