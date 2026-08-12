export default function PatientsLoading() {
  return (
    <div className="flex flex-col gap-6 max-w-5xl mx-auto animate-pulse">
      {/* Header */}
      <div>
        <div className="h-9 w-48 bg-muted rounded-lg mb-2" />
        <div className="h-4 w-72 bg-muted/60 rounded" />
      </div>

      {/* Search bar skeleton */}
      <div className="flex gap-3 items-center">
        <div className="h-10 flex-1 bg-muted rounded-lg" />
        <div className="h-10 w-36 bg-muted rounded-lg" />
      </div>

      {/* Table skeleton */}
      <div className="bg-white border border-border rounded-xl overflow-hidden shadow-xs">
        {/* Table header */}
        <div className="border-b border-border bg-muted/40 px-4 py-3 grid grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-4 bg-muted rounded" />
          ))}
        </div>
        {/* Table rows */}
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className="border-b border-border/60 px-4 py-4 grid grid-cols-4 gap-4 items-center"
          >
            <div className="h-4 w-3/4 bg-muted/60 rounded" />
            <div className="h-4 w-1/2 bg-muted/60 rounded" />
            <div className="h-4 w-2/3 bg-muted/60 rounded" />
            <div className="h-6 w-20 bg-muted/40 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  )
}
