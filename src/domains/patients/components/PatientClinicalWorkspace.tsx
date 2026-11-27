"use client"

import React, { useState } from "react"
import { useRouter } from "next/navigation"
import {
  Stethoscope,
  SplitSquareHorizontal,
  Pill,
  FolderOpen,
  DollarSign,
  CheckCircle2,
  CreditCard,
  Clock,
  Loader2,
  X,
} from "lucide-react"
import { updateAppointment } from "@/domains/appointments/actions"
import PaymentForm from "@/domains/finance/components/PaymentForm"

interface ActiveAppointmentInfo {
  id: string
  starts_at: string
  duration_minutes: number
  status: string
  reason: string | null
  amount: number | null
}

interface PatientClinicalWorkspaceProps {
  patientId: string
  isAdmin: boolean
  activeAppointment: ActiveAppointmentInfo | null
  odontogramNode: React.ReactNode
  imagingNode: React.ReactNode
  documentsGeneratorNode: React.ReactNode
  documentsNode: React.ReactNode
  financeNode: React.ReactNode
}

type WorkspaceTab = "odontograma" | "split_rx" | "recetas" | "documentos" | "pagos"

export default function PatientClinicalWorkspace({
  patientId,
  isAdmin,
  activeAppointment,
  odontogramNode,
  imagingNode,
  documentsGeneratorNode,
  documentsNode,
  financeNode,
}: PatientClinicalWorkspaceProps) {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("odontograma")
  const [apptStatus, setApptStatus] = useState(activeAppointment?.status || "")
  const [completing, setCompleting] = useState(false)
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [statusFeedback, setStatusFeedback] = useState<string | null>(null)

  const handleFinishConsultation = async () => {
    if (!activeAppointment || completing) return
    setCompleting(true)
    setStatusFeedback(null)
    try {
      const res = await updateAppointment(activeAppointment.id, { status: "completada" })
      if (res.success) {
        setApptStatus("completada")
        setStatusFeedback("✓ Consulta finalizada y marcada como Completada.")
        router.refresh()
      } else {
        setStatusFeedback(res.error || "No se pudo finalizar la consulta.")
      }
    } catch {
      setStatusFeedback("Error inesperado al actualizar la cita.")
    } finally {
      setCompleting(false)
    }
  }

  const tabs: {
    id: WorkspaceTab
    label: string
    icon: React.ComponentType<{ className?: string }>
  }[] = [
    { id: "odontograma", label: "Odontograma", icon: Stethoscope },
    { id: "split_rx", label: "Rx + Odontograma", icon: SplitSquareHorizontal },
    { id: "recetas", label: "Recetas y PDF", icon: Pill },
    { id: "documentos", label: "Documentos", icon: FolderOpen },
    { id: "pagos", label: "Pagos", icon: DollarSign },
  ]

  return (
    <div className="flex flex-col gap-6 w-full">
      {/* Barra de Consulta Activa (cuando el Dr. entra desde ▶ Atender) */}
      {activeAppointment && (
        <div className="sticky top-2 z-20 bg-gradient-to-r from-teal-700 to-emerald-700 text-white rounded-2xl p-4 shadow-lg border border-teal-500/40 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[10px] font-extrabold uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded-full">
                  Consulta en Curso
                </span>
                <span className="text-xs font-mono opacity-90">
                  {new Date(activeAppointment.starts_at).toLocaleTimeString("es-CO", {
                    hour: "2-digit",
                    minute: "2-digit",
                    hour12: true,
                    timeZone: "UTC",
                  })}{" "}
                  · {activeAppointment.duration_minutes} min
                </span>
                {activeAppointment.amount !== null && activeAppointment.amount !== undefined && (
                  <span className="text-xs font-bold bg-emerald-950/30 px-2 py-0.5 rounded-full">
                    Valor: ${activeAppointment.amount.toLocaleString("es-CO")}
                  </span>
                )}
              </div>
              <p className="text-sm font-extrabold mt-1">
                {activeAppointment.reason || "Consulta Odontológica"}
              </p>
              {statusFeedback && (
                <p className="text-xs font-semibold text-teal-100 mt-1">{statusFeedback}</p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {isAdmin && (
              <button
                type="button"
                onClick={() => setShowPaymentModal(true)}
                className="inline-flex items-center gap-1.5 bg-white/15 hover:bg-white/25 border border-white/30 text-white text-xs font-bold px-3.5 py-2 rounded-xl transition-colors cursor-pointer"
              >
                <CreditCard className="w-4 h-4" />
                <span>Registrar Cobro</span>
              </button>
            )}
            <button
              type="button"
              disabled={completing || apptStatus === "completada"}
              onClick={handleFinishConsultation}
              className="inline-flex items-center gap-1.5 bg-white text-teal-900 hover:bg-teal-50 text-xs font-extrabold px-4 py-2 rounded-xl shadow-sm transition-all cursor-pointer disabled:opacity-70"
            >
              {completing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Finalizando...</span>
                </>
              ) : apptStatus === "completada" ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Consulta Completada</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4 text-teal-700" />
                  <span>Finalizar Consulta</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Navegación por Pestañas Clínicas (Sin Scroll Infinito) */}
      <div className="bg-white border border-border rounded-2xl p-2 shadow-xs flex flex-wrap gap-1.5">
        {tabs.map((tab) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 min-w-[140px] flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                isActive
                  ? "bg-primary text-white shadow-xs"
                  : "bg-slate-50 text-[#475569] hover:bg-slate-100 hover:text-[#1E293B]"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{tab.label}</span>
            </button>
          )
        })}
      </div>

      {/* Contenido de la Pestaña Activa */}
      {activeTab === "odontograma" && <div>{odontogramNode}</div>}

      {activeTab === "split_rx" && (
        <div className="grid grid-cols-1 2xl:grid-cols-2 gap-6 items-start">
          <div className="w-full">{imagingNode}</div>
          <div className="w-full">{odontogramNode}</div>
        </div>
      )}

      {activeTab === "recetas" && <div>{documentsGeneratorNode}</div>}

      {activeTab === "documentos" && (
        <div className="flex flex-col gap-6">
          {documentsNode}
          {imagingNode}
        </div>
      )}

      {activeTab === "pagos" && <div>{financeNode}</div>}

      {/* Modal Directo de Cobro desde Consulta Activa */}
      {showPaymentModal && activeAppointment && (
        <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="relative w-full max-w-4xl bg-transparent">
            <button
              type="button"
              onClick={() => setShowPaymentModal(false)}
              className="absolute -top-3 -right-3 z-10 w-9 h-9 rounded-full bg-white border border-slate-200 shadow-md flex items-center justify-center text-slate-600 hover:text-slate-900 cursor-pointer"
              aria-label="Cerrar terminal de cobro"
            >
              <X className="w-4 h-4" />
            </button>
            <PaymentForm appointmentId={activeAppointment.id} patientId={patientId} />
          </div>
        </div>
      )}
    </div>
  )
}
