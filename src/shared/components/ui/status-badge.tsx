import React from "react"

export type StatusVariant =
  | "programada"
  | "confirmada"
  | "completada"
  | "cancelada"
  | "no_asistio"
  | "pago"
  | "reverso"
  | "pendiente"
  | "sent"
  | "failed"
  | "pending"
  | "normal"
  | "bajo_stock"
  | "agotado"
  | string

interface StatusConfig {
  label: string
  className: string
  dotColor?: string
}

const STATUS_DICTIONARY: Record<string, StatusConfig> = {
  // Citas
  programada: {
    label: "Programada",
    className: "bg-blue-50 text-blue-700 border-blue-200",
    dotColor: "bg-blue-500",
  },
  confirmada: {
    label: "Confirmada",
    className: "bg-teal-50 text-teal-700 border-teal-200",
    dotColor: "bg-teal-500",
  },
  completada: {
    label: "Completada",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dotColor: "bg-emerald-500",
  },
  cancelada: {
    label: "Cancelada",
    className: "bg-red-50 text-red-700 border-red-200",
    dotColor: "bg-red-500",
  },
  no_asistio: {
    label: "No asistió",
    className: "bg-amber-50 text-amber-700 border-amber-200",
    dotColor: "bg-amber-500",
  },

  // Finanzas
  pago: {
    label: "Pagado",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dotColor: "bg-emerald-500",
  },
  reverso: {
    label: "Reversado",
    className: "bg-rose-50 text-rose-700 border-rose-200",
    dotColor: "bg-rose-500",
  },
  pendiente: {
    label: "Pendiente",
    className: "bg-amber-50 text-amber-700 border-amber-200",
    dotColor: "bg-amber-500",
  },

  // Comunicaciones
  sent: {
    label: "Enviado",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dotColor: "bg-emerald-500",
  },
  failed: {
    label: "Fallido",
    className: "bg-red-50 text-red-700 border-red-200",
    dotColor: "bg-red-500",
  },
  pending: {
    label: "En espera",
    className: "bg-amber-50 text-amber-700 border-amber-200",
    dotColor: "bg-amber-500",
  },

  // Inventario
  normal: {
    label: "Normal",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dotColor: "bg-emerald-500",
  },
  bajo_stock: {
    label: "Bajo Stock",
    className: "bg-amber-50 text-amber-700 border-amber-200",
    dotColor: "bg-amber-500",
  },
  agotado: {
    label: "Agotado",
    className: "bg-red-50 text-red-700 border-red-200",
    dotColor: "bg-red-500",
  },
}

interface StatusBadgeProps {
  status: StatusVariant
  customLabel?: string
  showDot?: boolean
  className?: string
}

export function StatusBadge({
  status,
  customLabel,
  showDot = true,
  className = "",
}: StatusBadgeProps) {
  const normalizedKey = (status || "").toLowerCase().trim()
  const config = STATUS_DICTIONARY[normalizedKey] ?? {
    label: customLabel || status || "Desconocido",
    className: "bg-slate-50 text-slate-700 border-slate-200",
    dotColor: "bg-slate-400",
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${config.className} ${className}`}
    >
      {showDot && config.dotColor && (
        <span className={`w-1.5 h-1.5 rounded-full ${config.dotColor}`} />
      )}
      <span>{customLabel || config.label}</span>
    </span>
  )
}
export default StatusBadge
