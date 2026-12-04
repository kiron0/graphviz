import { Config } from "@/config"

import { cn } from "@/lib/utils"

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      className={cn("size-5", className)}
    >
      <path
        d="M6 7.5 17.5 5.5M6 7.5l3.5 10M17.5 5.5 9.5 17.5M17.5 5.5l1 11"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.55"
      />
      <circle
        cx="6"
        cy="7.5"
        r="2.25"
        fill="var(--background)"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <circle
        cx="17.5"
        cy="5.5"
        r="2.25"
        fill="var(--primary)"
        stroke="var(--primary)"
        strokeWidth="1.5"
      />
      <circle
        cx="9.5"
        cy="17.5"
        r="2.25"
        fill="var(--background)"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <circle
        cx="18.5"
        cy="16.5"
        r="2.25"
        fill="var(--background)"
        stroke="currentColor"
        strokeWidth="1.5"
      />
    </svg>
  )
}

export function Logo({
  className,
  showName = true,
}: {
  className?: string
  showName?: boolean
}) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <LogoMark />
      {showName && (
        <span className="font-display text-[16px] font-semibold tracking-[-0.01em]">
          {Config.title}
        </span>
      )}
    </span>
  )
}
