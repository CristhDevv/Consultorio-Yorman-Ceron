export default function PatientDetailLoading() {
  return (
    <div className="flex flex-col gap-6 animate-pulse">
      {/* Header */}
      <div>
        <div className="h-9 w-64 bg-muted rounded-lg mb-2" />
        <div className="h-4 w-48 bg-muted/60 rounded" />
      </div>

      {/* Patient card skeleton */}
      <div className="bg-white border border-border rounded-2xl p-6 shadow-xs">
        <div className="h-5 w-40 bg-muted rounded mb-4" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="flex flex-col gap-1.5">
              <div className="h-3 w-24 bg-muted/60 rounded" />
              <div className="h-5 w-40 bg-muted rounded" />
            </div>
          ))}
        </div>
      </div>

      {/* Odontogram skeleton */}
      <div className="bg-white border border-border rounded-2xl p-6 shadow-xs">
        <div className="h-5 w-32 bg-muted rounded mb-4" />
        <div className="h-48 bg-muted/30 rounded-xl" />
      </div>

      {/* Documents skeleton */}
      <div className="bg-white border border-border rounded-2xl p-6 shadow-xs">
        <div className="h-5 w-36 bg-muted rounded mb-4" />
        <div className="flex flex-col gap-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-12 bg-muted/30 rounded-lg" />
          ))}
        </div>
      </div>
    </div>
  )
}
