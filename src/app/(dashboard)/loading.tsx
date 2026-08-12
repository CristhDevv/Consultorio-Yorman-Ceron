import React from "react"

export default function DashboardLoading() {
  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-pulse">
      {/* Top Banner Skeleton */}
      <div className="h-36 sm:h-40 bg-slate-200 rounded-3xl" />

      {/* KPI Cards Skeleton */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, idx) => (
          <div key={idx} className="h-28 bg-slate-200 rounded-2xl" />
        ))}
      </div>

      {/* Two Column Layout Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Agenda & Modules */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-100 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-slate-200" />
                <div className="space-y-1.5">
                  <div className="w-40 h-4 bg-slate-200 rounded" />
                  <div className="w-24 h-3 bg-slate-200 rounded" />
                </div>
              </div>
              <div className="w-16 h-4 bg-slate-200 rounded" />
            </div>
            <div className="space-y-3 pt-3">
              {[...Array(3)].map((_, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-slate-50/50 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-10 bg-slate-200 rounded-lg" />
                    <div className="space-y-1.5">
                      <div className="w-32 h-3.5 bg-slate-200 rounded" />
                      <div className="w-20 h-3 bg-slate-200 rounded" />
                    </div>
                  </div>
                  <div className="w-20 h-7 bg-slate-200 rounded-lg" />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Sidebar info */}
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-100 p-5 space-y-4">
            <div className="w-32 h-4 bg-slate-200 rounded" />
            {[...Array(3)].map((_, idx) => (
              <div key={idx} className="h-16 bg-slate-100 rounded-xl" />
            ))}
          </div>
          <div className="h-20 bg-white rounded-2xl border border-slate-100 p-4" />
        </div>
      </div>
    </div>
  )
}
