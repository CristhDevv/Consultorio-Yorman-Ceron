import React from "react"
import { LucideIcon } from "lucide-react"

interface KPICardProps {
  title: string
  value: string | number
  subtitle?: string
  trend?: {
    value: string
    isPositive?: boolean
  }
  icon: LucideIcon
  colorTheme?: "teal" | "blue" | "emerald" | "amber" | "violet" | "rose"
  className?: string
}

const THEME_STYLES = {
  teal: {
    iconBg: "bg-teal-50 text-teal-600 border-teal-100",
    glow: "hover:border-teal-300",
  },
  blue: {
    iconBg: "bg-blue-50 text-blue-600 border-blue-100",
    glow: "hover:border-blue-300",
  },
  emerald: {
    iconBg: "bg-emerald-50 text-emerald-600 border-emerald-100",
    glow: "hover:border-emerald-300",
  },
  amber: {
    iconBg: "bg-amber-50 text-amber-600 border-amber-100",
    glow: "hover:border-amber-300",
  },
  violet: {
    iconBg: "bg-violet-50 text-violet-600 border-violet-100",
    glow: "hover:border-violet-300",
  },
  rose: {
    iconBg: "bg-rose-50 text-rose-600 border-rose-100",
    glow: "hover:border-rose-300",
  },
}

export function KPICard({
  title,
  value,
  subtitle,
  trend,
  icon: Icon,
  colorTheme = "teal",
  className = "",
}: KPICardProps) {
  const theme = THEME_STYLES[colorTheme] || THEME_STYLES.teal

  return (
    <div
      className={`bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-xs flex flex-col justify-between transition-all duration-200 hover:shadow-md ${theme.glow} ${className}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold text-[#64748B] uppercase tracking-wider">{title}</p>
          <p className="text-2xl sm:text-3xl font-extrabold text-[#1E293B] mt-1.5 tracking-tight">
            {value}
          </p>
        </div>
        <div
          className={`w-11 h-11 rounded-xl flex items-center justify-center border shrink-0 ${theme.iconBg}`}
        >
          <Icon className="w-5 h-5" />
        </div>
      </div>

      {(subtitle || trend) && (
        <div className="mt-4 pt-3 border-t border-[#F1F5F9] flex items-center justify-between text-xs">
          {subtitle && <span className="text-[#64748B]">{subtitle}</span>}
          {trend && (
            <span
              className={`inline-flex items-center font-bold px-2 py-0.5 rounded-full ${
                trend.isPositive
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-rose-50 text-rose-700"
              }`}
            >
              {trend.value}
            </span>
          )}
        </div>
      )}
    </div>
  )
}
export default KPICard
