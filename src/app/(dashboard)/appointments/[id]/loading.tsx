export default function AppointmentDetailLoading() {
  return (
    <div className="flex flex-col gap-6 max-w-3xl mx-auto animate-pulse">
      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start">
        <div>
          <div className="h-3 w-28 bg-muted/60 rounded mb-2" />
          <div className="h-9 w-48 bg-muted rounded-lg" />
        </div>
        <div className="h-10 w-36 bg-muted rounded-lg" />
      </div>

      {/* Info card skeleton */}
      <div className="bg-white border border-border rounded-2xl shadow-xs">
        <div className="border-b border-border p-5">
          <div className="h-5 w-48 bg-muted rounded mb-1" />
          <div className="h-4 w-64 bg-muted/60 rounded" />
        </div>
        <div className="p-5 flex flex-col gap-5">
          {[...Array(7)].map((_, i) => (
            <div key={i} className="grid grid-cols-3 gap-2">
              <div className="h-4 w-20 bg-muted/60 rounded" />
              <div className="col-span-2 h-4 w-40 bg-muted/60 rounded" />
            </div>
          ))}
        </div>
      </div>

      {/* Status control skeleton */}
      <div className="bg-white border border-border rounded-2xl p-5 shadow-xs">
        <div className="h-5 w-36 bg-muted rounded mb-4" />
        <div className="flex gap-2 flex-wrap">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-8 w-28 bg-muted rounded-lg" />
          ))}
        </div>
      </div>
    </div>
  )
}
