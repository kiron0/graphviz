import { Skeleton } from "@/components/ui/skeleton"

function ToolbarSkeleton() {
  return (
    <div className="border-border flex h-14 shrink-0 items-center gap-3 border-b px-3">
      <Skeleton className="h-8 w-24 rounded-md" />
      <Skeleton className="h-9 w-72 rounded-lg xl:mx-auto xl:w-96" />
      <div className="ml-auto flex items-center gap-1 xl:ml-0">
        <Skeleton className="hidden h-8 w-56 rounded-md xl:block" />
        <Skeleton className="size-8 rounded-md" />
        <Skeleton className="size-8 rounded-md" />
        <Skeleton className="size-8 rounded-md" />
        <Skeleton className="size-8 rounded-md" />
      </div>
    </div>
  )
}

function EdgeListSkeleton() {
  return (
    <div className="border-border flex w-64 shrink-0 flex-col border-r xl:w-72">
      <div className="border-border flex h-11 items-center border-b px-4">
        <Skeleton className="h-4 w-20" />
      </div>
      <div className="flex flex-1 flex-col gap-4 p-4">
        <Skeleton className="h-8 w-full rounded-lg" />
        <Skeleton className="h-8 w-full rounded-lg" />
        <Skeleton className="h-8 w-28 rounded-md" />
        <Skeleton className="min-h-48 w-full flex-1 rounded-lg" />
      </div>
    </div>
  )
}

function CanvasSkeleton() {
  return (
    <div className="bg-card bg-dot-grid relative min-w-0 flex-1">
      <Skeleton className="absolute top-[30%] left-[30%] size-10 rounded-full" />
      <Skeleton className="absolute top-[26%] left-[56%] size-10 rounded-full" />
      <Skeleton className="absolute top-[48%] left-[64%] size-10 rounded-full" />
      <Skeleton className="absolute top-[62%] left-[44%] size-10 rounded-full" />
      <Skeleton className="absolute top-[54%] left-[24%] size-10 rounded-full" />
    </div>
  )
}

function SidePanelSkeleton() {
  return (
    <div className="border-border hidden w-72 shrink-0 flex-col border-l xl:flex">
      <div className="flex flex-1 flex-col gap-3 p-4">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-4 w-36" />
      </div>
      <div className="border-border flex flex-col gap-2 border-t p-4">
        <Skeleton className="h-9 w-full rounded-md" />
        <div className="grid grid-cols-2 gap-2">
          <Skeleton className="h-8 w-full rounded-md" />
          <Skeleton className="h-8 w-full rounded-md" />
          <Skeleton className="h-8 w-full rounded-md" />
          <Skeleton className="h-8 w-full rounded-md" />
        </div>
      </div>
    </div>
  )
}

function MobileSkeleton() {
  return (
    <div className="bg-card bg-dot-grid relative flex min-h-0 flex-1 md:hidden">
      <div className="border-border bg-popover absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-xl border p-1">
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="size-10 rounded-md" />
        ))}
      </div>
    </div>
  )
}

export function EditorLoadingSkeleton() {
  return (
    <div className="bg-background flex h-dvh flex-col overflow-hidden">
      <MobileSkeleton />
      <div className="hidden h-full flex-col md:flex">
        <ToolbarSkeleton />
        <div className="flex min-h-0 flex-1">
          <EdgeListSkeleton />
          <CanvasSkeleton />
          <SidePanelSkeleton />
        </div>
      </div>
    </div>
  )
}

export default function Loading() {
  return <EditorLoadingSkeleton />
}
