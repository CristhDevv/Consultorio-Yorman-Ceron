export default function StaffLoading() {
  return (
    <div className="flex flex-col gap-6 max-w-5xl mx-auto animate-pulse">
      <div>
        <div className="h-9 w-56 bg-muted rounded-lg mb-2" />
        <div className="h-4 w-80 bg-muted/60 rounded" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="bg-white border border-border rounded-2xl p-5 shadow-xs">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-muted" />
              <div>
                <div className="h-4 w-32 bg-muted rounded mb-1" />
                <div className="h-3 w-20 bg-muted/60 rounded" />
              </div>
            </div>
            <div className="h-3 w-full bg-muted/40 rounded mb-2" />
            <div className="h-3 w-3/4 bg-muted/40 rounded" />
          </div>
        ))}
      </div>
    </div>
  )
}
