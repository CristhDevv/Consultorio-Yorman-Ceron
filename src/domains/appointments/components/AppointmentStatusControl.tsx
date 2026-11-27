"use client"

import React, { useState } from "react"
import { useRouter } from "next/navigation"
import { updateAppointment } from "../actions"
import { Alert, AlertDescription } from "@/shared/components/ui/alert"
import { CheckCircle2, Clock, UserCheck, AlertTriangle, XCircle } from "lucide-react"

type AppointmentStatus = "programada" | "confirmada" | "completada" | "cancelada" | "no_asistio"

interface AppointmentStatusControlProps {
  appointmentId: string
  currentStatus: string
}

const STATUS_OPTIONS: {
  value: AppointmentStatus
  label: string
  activeClass: string
  idleClass: string
  icon: React.ComponentType<{ className?: string }>
}[] = [
  {
    value: "programada",
    label: "Programada",
    activeClass: "bg-blue-600 text-white border-blue-600 shadow-sm",
    idleClass: "bg-white text-blue-700 border-blue-200 hover:bg-blue-50",
    icon: Clock,
  },
  {
    value: "confirmada",
    label: "Confirmar",
    activeClass: "bg-teal-600 text-white border-teal-600 shadow-sm",
    idleClass: "bg-white text-teal-700 border-teal-200 hover:bg-teal-50",
    icon: UserCheck,
  },
  {
    value: "completada",
    label: "Completada",
    activeClass: "bg-emerald-600 text-white border-emerald-600 shadow-sm",
    idleClass: "bg-white text-emerald-700 border-emerald-200 hover:bg-emerald-50",
    icon: CheckCircle2,
  },
  {
    value: "no_asistio",
    label: "No asistió",
    activeClass: "bg-amber-600 text-white border-amber-600 shadow-sm",
    idleClass: "bg-white text-amber-700 border-amber-200 hover:bg-amber-50",
    icon: AlertTriangle,
  },
  {
    value: "cancelada",
    label: "Cancelada",
    activeClass: "bg-red-600 text-white border-red-600 shadow-sm",
    idleClass: "bg-white text-red-700 border-red-200 hover:bg-red-50",
    icon: XCircle,
  },
]

export default function AppointmentStatusControl({ appointmentId, currentStatus }: AppointmentStatusControlProps) {
  const router = useRouter()
  const [status, setStatus] = useState<AppointmentStatus>(currentStatus as AppointmentStatus)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const handleStatusChange = async (newStatus: AppointmentStatus) => {
    if (newStatus === status || loading) return
    const previous = status
    setStatus(newStatus)
    setLoading(true)
    setErrorMsg(null)
    setSuccess(false)

    try {
      const res = await updateAppointment(appointmentId, { status: newStatus })
      if (res.success) {
        setSuccess(true)
        router.refresh()
        setTimeout(() => setSuccess(false), 3000)
      } else {
        setErrorMsg(res.error || "No se pudo actualizar el estado de la cita.")
        setStatus(previous)
      }
    } catch (err) {
      console.error("Error updating status:", err)
      setErrorMsg("Ocurrió un error inesperado.")
      setStatus(previous)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col gap-3 p-4 bg-white border border-border rounded-2xl shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <p className="text-foreground font-bold text-sm">Cambiar Estado en 1 Toque</p>
          <span className="text-xs text-muted-foreground">
            Actualiza el estado de la cita instantáneamente.
          </span>
        </div>

        <div className="flex items-center gap-2">
          {loading && (
            <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          )}
          {success && (
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
              ✓ Estado actualizado
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {STATUS_OPTIONS.map((opt) => {
          const Icon = opt.icon
          const isSelected = status === opt.value
          return (
            <button
              key={opt.value}
              type="button"
              disabled={loading}
              onClick={() => handleStatusChange(opt.value)}
              className={`flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer disabled:opacity-50 ${
                isSelected ? opt.activeClass : opt.idleClass
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{opt.label}</span>
            </button>
          )
        })}
      </div>

      {errorMsg && (
        <Alert variant="destructive" className="bg-red-50 border-red-200 text-red-750 py-2.5">
          <AlertDescription className="text-xs">{errorMsg}</AlertDescription>
        </Alert>
      )}
    </div>
  )
}
