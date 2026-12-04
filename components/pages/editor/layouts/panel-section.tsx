import * as React from "react"

import { cn } from "@/lib/utils"

export function PanelHeader({
  title,
  meta,
  className,
}: {
  title: string
  meta?: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        "border-border flex h-11 shrink-0 items-center justify-between gap-2 border-b px-4",
        className
      )}
    >
      <h2 className="text-sm font-medium">{title}</h2>
      {meta}
    </div>
  )
}

export function FieldGroup({
  label,
  children,
  className,
}: {
  label: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div className="text-muted-foreground text-xs font-medium">{label}</div>
      {children}
    </div>
  )
}

export function EdgeListPanel({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PanelHeader title="Edge list" />
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-auto p-4">
        {children}
      </div>
    </>
  )
}
