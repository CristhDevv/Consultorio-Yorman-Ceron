export default function ReportsLoading() {
  return (
    <div className="flex flex-col gap-6 max-w-5xl mx-auto animate-pulse">
      <div>
        <div className="h-9 w-36 bg-muted rounded-lg mb-2" />
        <div className="h-4 w-64 bg-muted/60 rounded" />
      </div>

      {/* Date filter bar */}
      <div className="bg-white border border-border rounded-xl p-4 shadow-xs flex gap-4">
        <div className="h-10 w-40 bg-muted rounded-lg" />
        <div className="h-10 w-40 bg-muted rounded-lg" />
        <div className="h-10 w-28 bg-muted rounded-lg ml-auto" />
      </div>

      {/* KPI grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="bg-white border border-border rounded-2xl p-5 shadow-xs">
            <div className="h-3 w-24 bg-muted/60 rounded mb-3" />
            <div className="h-7 w-32 bg-muted rounded" />
          </div>
        ))}
      </div>

      {/* Chart placeholder */}
      <div className="bg-white border border-border rounded-xl p-5 shadow-xs">
        <div className="h-5 w-40 bg-muted rounded mb-4" />
        <div className="h-48 bg-muted/20 rounded-xl" />
      </div>
    </div>
  )
}
