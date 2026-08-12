export default function FinanceLoading() {
  return (
    <div className="flex flex-col gap-6 max-w-5xl mx-auto animate-pulse">
      {/* Header */}
      <div>
        <div className="h-9 w-36 bg-muted rounded-lg mb-2" />
        <div className="h-4 w-72 bg-muted/60 rounded" />
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-white border border-border rounded-2xl p-5 shadow-xs">
            <div className="h-3 w-24 bg-muted/60 rounded mb-3" />
            <div className="h-7 w-32 bg-muted rounded" />
          </div>
        ))}
      </div>

      {/* Tabs skeleton */}
      <div className="flex gap-2 border-b border-border pb-0">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-9 w-28 bg-muted rounded-t-lg" />
        ))}
      </div>

      {/* Content skeleton */}
      <div className="bg-white border border-border rounded-xl shadow-xs">
        <div className="border-b border-border px-5 py-4">
          <div className="h-5 w-40 bg-muted rounded" />
        </div>
        <div className="p-5 flex flex-col gap-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-12 bg-muted/30 rounded-lg" />
          ))}
        </div>
      </div>
    </div>
  )
}
