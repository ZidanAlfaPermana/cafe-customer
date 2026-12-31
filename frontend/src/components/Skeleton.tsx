export function Skeleton({ className = '' }: { className?: string }) {
  return <div aria-hidden="true" className={`animate-pulse rounded-lg bg-stone-200 motion-reduce:animate-none ${className}`} />
}

export function MenuSkeleton() {
  return (
    <div role="status" className="mx-auto grid max-w-5xl grid-cols-2 gap-4 p-4 md:grid-cols-4">
      <span className="sr-only">Memuat menu...</span>
      {[1, 2, 3, 4].map((n) => (
        <div key={n} className="space-y-2 rounded-xl bg-white p-3">
          <Skeleton className="h-32" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      ))}
    </div>
  )
}

export function ListSkeleton() {
  return (
    <div role="status" className="space-y-3 p-4">
      <span className="sr-only">Memuat...</span>
      {[1, 2, 3].map((n) => (
        <Skeleton key={n} className="h-24" />
      ))}
    </div>
  )
}