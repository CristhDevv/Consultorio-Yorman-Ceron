export default function AppointmentsLoading() {
  return (
    <div className="flex flex-col gap-6 max-w-5xl mx-auto animate-pulse">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="h-9 w-32 bg-muted rounded-lg mb-2" />
          <div className="h-4 w-64 bg-muted/60 rounded" />
        </div>
        <div className="h-10 w-32 bg-muted rounded-lg" />
      </div>

      {/* Filter bar */}
      <div className="flex gap-3">
        <div className="h-10 flex-1 bg-muted rounded-lg" />
        <div className="h-10 w-40 bg-muted rounded-lg" />
      </div>

      {/* Appointments list skeleton */}
      <div className="bg-white border border-border rounded-xl overflow-hidden shadow-xs">
        <div className="border-b border-border bg-muted/40 px-4 py-3 grid grid-cols-5 gap-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-4 bg-muted rounded" />
          ))}
        </div>
        {[...Array(7)].map((_, i) => (
          <div
            key={i}
            className="border-b border-border/60 px-4 py-4 grid grid-cols-5 gap-4 items-center"
          >
            <div className="h-4 w-3/4 bg-muted/60 rounded" />
            <div className="h-4 w-full bg-muted/60 rounded" />
            <div className="h-4 w-1/2 bg-muted/60 rounded" />
            <div className="h-6 w-24 bg-muted/40 rounded-full" />
            <div className="h-8 w-16 bg-muted/40 rounded" />
          </div>
        ))}
      </div>
    </div>
  )
}
