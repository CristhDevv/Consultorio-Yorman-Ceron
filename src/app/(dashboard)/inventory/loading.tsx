export default function InventoryLoading() {
  return (
    <div className="flex flex-col gap-8 max-w-5xl mx-auto animate-pulse">
      <div>
        <div className="h-9 w-36 bg-muted rounded-lg mb-2" />
        <div className="h-4 w-64 bg-muted/60 rounded" />
      </div>

      {/* Table skeleton */}
      <div className="bg-white border border-border rounded-xl overflow-hidden shadow-xs">
        <div className="border-b border-border bg-muted/40 px-4 py-3 grid grid-cols-6 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-4 bg-muted rounded" />
          ))}
        </div>
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="border-b border-border/60 px-4 py-4 grid grid-cols-6 gap-4 items-center"
          >
            <div className="h-4 w-3/4 bg-muted/60 rounded" />
            <div className="h-4 w-1/2 bg-muted/60 rounded" />
            <div className="h-4 w-full bg-muted/60 rounded" />
            <div className="h-4 w-1/2 bg-muted/60 rounded" />
            <div className="h-4 w-2/3 bg-muted/60 rounded" />
            <div className="h-6 w-20 bg-muted/40 rounded-full mx-auto" />
          </div>
        ))}
      </div>

      {/* Forms skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[...Array(2)].map((_, i) => (
          <div key={i} className="bg-white border border-border rounded-2xl p-5 shadow-xs">
            <div className="h-5 w-40 bg-muted rounded mb-4" />
            <div className="flex flex-col gap-3">
              {[...Array(4)].map((_, j) => (
                <div key={j} className="h-10 bg-muted/40 rounded-lg" />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
