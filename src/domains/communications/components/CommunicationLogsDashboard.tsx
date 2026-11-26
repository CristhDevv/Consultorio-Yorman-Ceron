"use client"

import React, { useState, useEffect, useCallback } from "react"
import { CommunicationLogWithPatient, PatientWithLogs } from "../actions"
import { StatusBadge } from "@/shared/components/ui/status-badge"
import { Mail, RefreshCw, CheckCircle2, XCircle, Clock } from "lucide-react"

interface CommunicationLogsDashboardProps {
  onFetchLogs: (filters?: { status?: string; patientId?: string }) => Promise<{ success: boolean; data?: CommunicationLogWithPatient[]; error?: string }>
  onFetchPatients: () => Promise<{ success: boolean; data?: PatientWithLogs[]; error?: string }>
  onRetryLog?: (logId: string) => Promise<{ success: boolean; error?: string }>
}

export default function CommunicationLogsDashboard({
  onFetchLogs,
  onFetchPatients,
  onRetryLog,
}: CommunicationLogsDashboardProps) {
  const [logs, setLogs] = useState<CommunicationLogWithPatient[]>([])
  const [patients, setPatients] = useState<PatientWithLogs[]>([])
  const [statusFilter, setStatusFilter] = useState<string>("")
  const [patientFilter, setPatientFilter] = useState<string>("")
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [retryingId, setRetryingId] = useState<string | null>(null)

  // Memoized fetch function
  const fetchLogs = useCallback(async (status: string, patientId: string) => {
    setIsLoading(true)
    setErrorMsg(null)
    try {
      const result = await onFetchLogs({
        status: status || undefined,
        patientId: patientId || undefined,
      })
      if (result.success && result.data) {
        setLogs(result.data)
      } else {
        setErrorMsg(result.error || "Ocurrió un error al cargar los logs.")
      }
    } catch {
      setErrorMsg("Ocurrió un error inesperado al consultar los logs.")
    } finally {
      setIsLoading(false)
    }
  }, [onFetchLogs])

  // Load initial data (patients and logs)
  useEffect(() => {
    async function loadInitialData() {
      setIsLoading(true)
      try {
        const [patientsRes, logsRes] = await Promise.all([
          onFetchPatients(),
          onFetchLogs(),
        ])

        if (patientsRes.success && patientsRes.data) {
          setPatients(patientsRes.data)
        } else if (!patientsRes.success) {
          setErrorMsg(patientsRes.error || "Error al cargar la lista de pacientes.")
        }

        if (logsRes.success && logsRes.data) {
          setLogs(logsRes.data)
        } else if (!logsRes.success) {
          setErrorMsg(logsRes.error || "Error al cargar los logs de comunicación.")
        }
      } catch {
        setErrorMsg("Error al conectar con el servidor.")
      } finally {
        setIsLoading(false)
      }
    }

    loadInitialData()
  }, [onFetchLogs, onFetchPatients])

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value
    setStatusFilter(value)
    fetchLogs(value, patientFilter)
  }

  const handlePatientChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value
    setPatientFilter(value)
    fetchLogs(statusFilter, value)
  }

  const handleRetry = async (logId: string) => {
    if (!onRetryLog) return
    setRetryingId(logId)
    setErrorMsg(null)
    try {
      const res = await onRetryLog(logId)
      if (!res.success) {
        setErrorMsg(res.error || "No se pudo reenviar el correo.")
      }
      await fetchLogs(statusFilter, patientFilter)
    } catch {
      setErrorMsg("Error inesperado al reintentar el envío.")
    } finally {
      setRetryingId(null)
    }
  }

  const sentCount = logs.filter((l) => l.status === "sent").length
  const failedCount = logs.filter((l) => l.status === "failed").length
  const pendingCount = logs.filter((l) => l.status === "pending").length

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* ── KPI Summary Cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-border shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-[#64748B] uppercase tracking-wider">Correos Enviados</p>
            <p className="text-2xl font-extrabold text-emerald-700 mt-1">{sentCount}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-border shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-[#64748B] uppercase tracking-wider">En Cola / Pendientes</p>
            <p className="text-2xl font-extrabold text-amber-700 mt-1">{pendingCount}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 border border-amber-100 flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-border shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-[#64748B] uppercase tracking-wider">Fallidos</p>
            <p className="text-2xl font-extrabold text-rose-700 mt-1">{failedCount}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 border border-rose-100 flex items-center justify-center">
            <XCircle className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* ── Filtros ── */}
      <div className="bg-white border border-border rounded-2xl p-4 flex flex-col md:flex-row gap-4 shadow-xs">
        <div className="flex-1 flex flex-col gap-1.5">
          <label htmlFor="status-select" className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
            Filtrar por Estado
          </label>
          <select
            id="status-select"
            value={statusFilter}
            onChange={handleStatusChange}
            className="bg-white border border-border rounded-xl px-3 py-2 text-foreground text-xs font-semibold focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors w-full cursor-pointer"
          >
            <option value="">Todos los estados</option>
            <option value="sent">Enviado (sent)</option>
            <option value="pending">Pendiente (pending)</option>
            <option value="failed">Fallido (failed)</option>
          </select>
        </div>

        <div className="flex-1 flex flex-col gap-1.5">
          <label htmlFor="patient-select" className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
            Filtrar por Paciente
          </label>
          <select
            id="patient-select"
            value={patientFilter}
            onChange={handlePatientChange}
            className="bg-white border border-border rounded-xl px-3 py-2 text-foreground text-xs font-semibold focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors w-full cursor-pointer"
          >
            <option value="">Todos los pacientes</option>
            {patients.map((p) => (
              <option key={p.id} value={p.id}>
                {p.full_name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Error state */}
      {errorMsg && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-4 text-red-700 text-xs font-semibold shadow-xs">
          <p className="font-bold">Error al cargar datos</p>
          <p className="mt-1">{errorMsg}</p>
        </div>
      )}

      {/* Main Table card */}
      <div className="bg-white border border-border rounded-2xl overflow-hidden shadow-xs">
        <div className="px-5 py-4 border-b border-border bg-slate-50/60 flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#1E293B]">Registros de Auditoría</h2>
          <button
            onClick={() => fetchLogs(statusFilter, patientFilter)}
            className="text-xs text-primary hover:text-primary/80 font-bold flex items-center gap-1 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Actualizar</span>
          </button>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-12 gap-3 text-muted-foreground">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
            <p className="text-xs font-medium">Cargando logs de comunicación...</p>
          </div>
        ) : logs.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground space-y-2">
            <Mail className="w-8 h-8 text-[#94A3B8] mx-auto" />
            <p className="text-sm font-bold text-[#1E293B]">No se encontraron logs</p>
            <p className="text-xs text-[#64748B]">Las notificaciones automáticas aparecerán aquí.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse text-foreground">
              <thead>
                <tr className="border-b border-border text-muted-foreground bg-slate-50/70 font-bold uppercase tracking-wider">
                  <th className="py-3.5 px-4">Paciente</th>
                  <th className="py-3.5 px-4">Canal</th>
                  <th className="py-3.5 px-4">Evento</th>
                  <th className="py-3.5 px-4">Estado</th>
                  <th className="py-3.5 px-4">Fecha Creación</th>
                  <th className="py-3.5 px-4">Fecha Envío</th>
                  <th className="py-3.5 px-4">Detalle / Error</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {logs.map((log) => {
                  const createdDate = new Date(log.created_at).toLocaleString("es-CO", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })
                  const sentDate = log.sent_at
                    ? new Date(log.sent_at).toLocaleString("es-CO", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : "—"

                  return (
                    <tr key={log.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-4 font-bold text-foreground">
                        {log.patients?.full_name || "Paciente Desconocido"}
                      </td>
                      <td className="py-3 px-4 font-mono uppercase text-[#64748B]">
                        {log.channel}
                      </td>
                      <td className="py-3 px-4 font-medium text-foreground capitalize">
                        {log.event_type}
                      </td>
                      <td className="py-3 px-4">
                        <StatusBadge status={log.status} />
                      </td>
                      <td className="py-3 px-4 text-[#64748B]">
                        {createdDate}
                      </td>
                      <td className="py-3 px-4 text-[#64748B]">
                        {sentDate}
                      </td>
                      <td className="py-3 px-4 max-w-xs">
                        {log.status === "failed" ? (
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-red-700 font-semibold truncate" title={log.error_message || ""}>
                              {log.error_message || "Envío fallido"}
                            </span>
                            {onRetryLog && (
                              <button
                                type="button"
                                disabled={retryingId === log.id}
                                onClick={() => handleRetry(log.id)}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 text-[#1E293B] font-bold text-[10px] shrink-0 cursor-pointer disabled:opacity-50"
                              >
                                <RefreshCw className={`w-3 h-3 ${retryingId === log.id ? "animate-spin" : ""}`} />
                                <span>{retryingId === log.id ? "Enviando..." : "Reintentar"}</span>
                              </button>
                            )}
                          </div>
                        ) : (
                          <span className="text-muted-foreground/60">—</span>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
