import { Skeleton } from "@/components/ui/skeleton"

function ToolbarSkeleton() {
  return (
    <div className="border-border bg-background flex h-16 shrink-0 items-center justify-between border-b px-3 md:px-4">
      <div className="flex items-center gap-2">
        <Skeleton className="h-9 w-9 rounded-full" />
        <Skeleton className="h-9 w-24" />
        <Skeleton className="hidden h-9 w-32 md:block" />
      </div>
      <div className="hidden items-center gap-2 md:flex">
        <Skeleton className="h-9 w-40" />
        <Skeleton className="h-9 w-24" />
        <Skeleton className="h-9 w-9 rounded-full" />
      </div>
      <div className="flex items-center gap-2 md:hidden">
        <Skeleton className="h-9 w-9 rounded-full" />
        <Skeleton className="h-9 w-9 rounded-full" />
      </div>
    </div>
  )
}

function DesktopSkeleton() {
  return (
    <div className="hidden min-h-0 flex-1 overflow-hidden lg:flex">
      <div className="border-border w-52 shrink-0 border-r p-3 md:w-64 xl:w-76">
        <div className="space-y-3">
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-44 w-full" />
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-9 w-28" />
        </div>
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="border-border m-2 min-h-0 flex-1 rounded-lg border p-4">
          <div className="grid h-full place-items-center rounded-md bg-accent/40">
            <div className="relative h-full w-full">
              <Skeleton className="absolute top-[14%] left-[18%] h-10 w-10 rounded-full" />
              <Skeleton className="absolute top-[12%] left-[42%] h-10 w-10 rounded-full" />
              <Skeleton className="absolute top-[24%] right-[18%] h-10 w-10 rounded-full" />
              <Skeleton className="absolute top-[48%] right-[11%] h-10 w-10 rounded-full" />
              <Skeleton className="absolute bottom-[18%] right-[20%] h-10 w-10 rounded-full" />
              <Skeleton className="absolute bottom-[10%] left-[42%] h-10 w-10 rounded-full" />
              <Skeleton className="absolute bottom-[18%] left-[18%] h-10 w-10 rounded-full" />
              <Skeleton className="absolute top-[48%] left-[10%] h-10 w-10 rounded-full" />
            </div>
          </div>
        </div>
      </div>
      <div className="border-border flex w-52 shrink-0 flex-col border-l p-3 md:w-64 xl:w-76">
        <div className="flex-1 space-y-3">
          <Skeleton className="h-6 w-28" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
        <div className="pt-3">
          <Skeleton className="h-10 w-full" />
          <div className="mt-2 grid grid-cols-2 gap-2">
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-9 w-full" />
          </div>
        </div>
      </div>
    </div>
  )
}

function TabletSkeleton() {
  return (
    <div className="hidden min-h-0 flex-1 overflow-hidden md:flex lg:hidden">
      <div className="border-border w-52 shrink-0 border-r p-3 md:w-64">
        <div className="space-y-3">
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-44 w-full" />
          <Skeleton className="h-28 w-full" />
        </div>
      </div>
      <div className="relative flex min-w-0 flex-1 flex-col">
        <div className="border-border m-2 min-h-0 flex-1 rounded-lg border p-4">
          <Skeleton className="h-full w-full rounded-md" />
        </div>
        <Skeleton className="absolute right-4 bottom-4 h-10 w-10 rounded-full" />
      </div>
    </div>
  )
}

function MobileSkeleton() {
  return (
    <div className="relative flex min-h-0 flex-1 md:hidden">
      <Skeleton className="m-3 h-[calc(100%-1.5rem)] w-[calc(100%-1.5rem)] rounded-xl" />
      <div className="border-border bg-background/90 absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full border px-3 py-1.5 shadow-lg backdrop-blur-sm">
        <Skeleton className="h-10 w-10 rounded-full" />
        <Skeleton className="h-10 w-10 rounded-full" />
        <Skeleton className="h-10 w-10 rounded-full" />
        <Skeleton className="h-10 w-10 rounded-full" />
        <Skeleton className="h-10 w-10 rounded-full" />
        <Skeleton className="h-10 w-10 rounded-full" />
      </div>
    </div>
  )
}

export function EditorLoadingSkeleton() {
  return (
    <div className="bg-background flex h-screen flex-col overflow-hidden">
      <ToolbarSkeleton />
      <MobileSkeleton />
      <TabletSkeleton />
      <DesktopSkeleton />
    </div>
  )
}

export default function Loading() {
  return <EditorLoadingSkeleton />
}
