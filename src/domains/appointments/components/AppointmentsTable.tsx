"use client"

import React, { useState, useMemo } from "react"
import Link from "next/link"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/components/ui/table"
import { Input } from "@/shared/components/ui/input"
import { Button } from "@/shared/components/ui/button"
import { StatusBadge } from "@/shared/components/ui/status-badge"
import {
  Search,
  X,
  CalendarDays,
  PlusCircle,
  Filter,
  List,
  Download,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  Clock,
} from "lucide-react"
import { downloadCsv, buildWhatsAppReminderUrl } from "@/shared/lib/export"

interface Appointment {
  id: string
  starts_at: string
  duration_minutes: number
  status: string
  reason: string | null
  notes: string | null
  dentist_id: string
  patients: {
    id: string
    full_name: string
    document_id: string
    phone?: string | null
  } | null
  profiles: {
    id: string
    full_name: string | null
  } | null
  branches?: {
    id: string
    name: string
  } | null
}

interface AppointmentsTableProps {
  initialAppointments: Appointment[]
}

function formatDateTime(isoString: string): string {
  const date = new Date(isoString)
  return date.toLocaleString("es-CO", {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "UTC",
  })
}

const FILTER_TABS = [
  { id: "all", label: "Todas" },
  { id: "programada", label: "Programadas" },
  { id: "confirmada", label: "Confirmadas" },
  { id: "completada", label: "Completadas" },
  { id: "cancelada", label: "Canceladas" },
]

export default function AppointmentsTable({ initialAppointments }: AppointmentsTableProps) {
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [dentistFilter, setDentistFilter] = useState("all")
  const [viewMode, setViewMode] = useState<"list" | "calendar">("list")
  const [weekOffset, setWeekOffset] = useState(0)
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10

  // Unique dentists list for filtering
  const dentistsList = useMemo(() => {
    const map = new Map<string, string>()
    for (const a of initialAppointments) {
      if (a.dentist_id && a.profiles?.full_name) {
        map.set(a.dentist_id, a.profiles.full_name)
      }
    }
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }))
  }, [initialAppointments])

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value)
    setCurrentPage(1)
  }

  const filteredAppointments = useMemo(() => {
    const q = search.toLowerCase().trim()
    return initialAppointments.filter((a) => {
      const matchesStatus = statusFilter === "all" || a.status === statusFilter
      if (!matchesStatus) return false

      const matchesDentist = dentistFilter === "all" || a.dentist_id === dentistFilter
      if (!matchesDentist) return false

      if (!q) return true

      const patientName = a.patients?.full_name?.toLowerCase() ?? ""
      const dentistName = a.profiles?.full_name?.toLowerCase() ?? ""
      const reason = a.reason?.toLowerCase() ?? ""
      const documentId = a.patients?.document_id ?? ""

      return (
        patientName.includes(q) ||
        dentistName.includes(q) ||
        reason.includes(q) ||
        documentId.includes(q)
      )
    })
  }, [initialAppointments, search, statusFilter, dentistFilter])

  // Calculate 7 days of the selected week (Monday to Sunday)
  const weekDays = useMemo(() => {
    const now = new Date()
    const dayOfWeek = now.getUTCDay() // 0 = Sun, 1 = Mon...
    const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek
    const monday = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + diffToMonday + weekOffset * 7))

    return Array.from({ length: 7 }, (_, idx) => {
      const d = new Date(monday)
      d.setUTCDate(monday.getUTCDate() + idx)
      const isoDate = d.toISOString().slice(0, 10)
      const label = d.toLocaleDateString("es-CO", {
        weekday: "short",
        day: "numeric",
        month: "short",
        timeZone: "UTC",
      })
      const appts = filteredAppointments.filter((a) => a.starts_at.slice(0, 10) === isoDate)
      return { isoDate, label, appts }
    })
  }, [filteredAppointments, weekOffset])

  const handleExportCsv = () => {
    downloadCsv(
      `agenda-citas-${new Date().toISOString().slice(0, 10)}.csv`,
      ["Fecha y Hora", "Duración (min)", "Paciente", "Documento", "Teléfono", "Odontólogo", "Sucursal", "Estado", "Motivo"],
      filteredAppointments.map((a) => [
        formatDateTime(a.starts_at),
        a.duration_minutes,
        a.patients?.full_name ?? "",
        a.patients?.document_id ?? "",
        a.patients?.phone ?? "",
        a.profiles?.full_name ?? "",
        a.branches?.name ?? "",
        a.status,
        a.reason ?? "",
      ])
    )
  }

  const totalPages = Math.ceil(filteredAppointments.length / itemsPerPage)
  const paginatedAppointments = filteredAppointments.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

  return (
    <div className="flex flex-col gap-4">
      {/* Controles de Búsqueda y Filtros Rápidos */}
      <div className="bg-white border border-border p-4 rounded-2xl shadow-xs space-y-3">
        <div className="flex flex-col lg:flex-row gap-3 justify-between items-stretch lg:items-center">
          <div className="flex flex-col sm:flex-row gap-2.5 flex-1">
            <div className="relative w-full sm:max-w-md">
              <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                type="text"
                value={search}
                onChange={handleSearchChange}
                placeholder="Buscar por paciente, documento, odontólogo..."
                className="bg-white border-border text-foreground pl-9 pr-8 focus:border-primary w-full text-xs rounded-xl"
              />
              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#1E293B] p-0.5 rounded-full"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {dentistsList.length > 0 && (
              <select
                aria-label="Filtrar por odontólogo"
                value={dentistFilter}
                onChange={(e) => {
                  setDentistFilter(e.target.value)
                  setCurrentPage(1)
                }}
                className="bg-slate-50 border border-border rounded-xl px-3 py-2 text-xs font-semibold text-[#1E293B] focus:outline-none focus:border-primary cursor-pointer"
              >
                <option value="all">Todos los odontólogos</option>
                {dentistsList.map((d) => (
                  <option key={d.id} value={d.id}>
                    Dr(a). {d.name}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {/* Selector Vista Lista / Calendario */}
            <div className="inline-flex rounded-xl border border-border bg-slate-50 p-0.5">
              <button
                type="button"
                onClick={() => setViewMode("list")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  viewMode === "list"
                    ? "bg-white text-[#1E293B] shadow-2xs"
                    : "text-[#64748B] hover:text-[#1E293B]"
                }`}
              >
                <List className="w-3.5 h-3.5" />
                <span>Lista</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("calendar")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  viewMode === "calendar"
                    ? "bg-white text-[#1E293B] shadow-2xs"
                    : "text-[#64748B] hover:text-[#1E293B]"
                }`}
              >
                <CalendarDays className="w-3.5 h-3.5" />
                <span>Calendario</span>
              </button>
            </div>

            <Button
              type="button"
              variant="outline"
              onClick={handleExportCsv}
              disabled={filteredAppointments.length === 0}
              className="border-border text-[#1E293B] hover:bg-slate-50 font-semibold text-xs rounded-xl flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Exportar CSV</span>
            </Button>

            <Link
              href="/appointments/new"
              className="w-full sm:w-auto shrink-0 inline-flex items-center justify-center gap-1.5 bg-primary hover:bg-primary/90 text-white font-bold text-xs shadow-xs rounded-xl px-4 py-2 transition-colors"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Nueva Cita</span>
            </Link>
          </div>
        </div>

        {/* Status Filter Pill Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 pb-1 text-xs">
          <span className="text-[#94A3B8] text-[11px] font-bold uppercase tracking-wider mr-1 shrink-0 flex items-center gap-1">
            <Filter className="w-3 h-3" /> Estado:
          </span>
          {FILTER_TABS.map((tab) => {
            const isSelected = statusFilter === tab.id
            const count =
              tab.id === "all"
                ? initialAppointments.length
                : initialAppointments.filter((a) => a.status === tab.id).length

            return (
              <button
                key={tab.id}
                onClick={() => {
                  setStatusFilter(tab.id)
                  setCurrentPage(1)
                }}
                className={`px-3 py-1 rounded-lg font-semibold text-xs transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                  isSelected
                    ? "bg-primary text-white shadow-2xs"
                    : "bg-slate-100 text-[#64748B] hover:bg-slate-200"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                    isSelected ? "bg-white/25 text-white" : "bg-white text-[#64748B]"
                  }`}
                >
                  {count}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {viewMode === "calendar" ? (
        <div className="bg-white border border-border rounded-2xl overflow-hidden shadow-xs">
          {/* Barra de navegación semanal */}
          <div className="px-5 py-3.5 border-b border-border bg-slate-50/70 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <CalendarDays className="w-4 h-4 text-primary" />
              <span className="text-xs font-extrabold text-[#1E293B] uppercase tracking-wider">
                Semana: {weekDays[0]?.label} — {weekDays[6]?.label}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setWeekOffset((w) => w - 1)}
                className="h-7 px-2.5 text-xs rounded-lg border-border"
              >
                <ChevronLeft className="w-3.5 h-3.5 mr-1" />
                Anterior
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setWeekOffset(0)}
                className="h-7 px-3 text-xs font-bold rounded-lg border-border"
              >
                Hoy
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setWeekOffset((w) => w + 1)}
                className="h-7 px-2.5 text-xs rounded-lg border-border"
              >
                Siguiente
                <ChevronRight className="w-3.5 h-3.5 ml-1" />
              </Button>
            </div>
          </div>

          {/* Grilla semanal de 7 columnas */}
          <div className="grid grid-cols-1 md:grid-cols-7 divide-y md:divide-y-0 md:divide-x divide-border/70">
            {weekDays.map((day) => (
              <div key={day.isoDate} className="min-h-[260px] flex flex-col bg-white">
                <div className="px-3 py-2.5 border-b border-border/60 bg-slate-50/40 flex items-center justify-between">
                  <span className="text-xs font-bold text-[#1E293B] capitalize">{day.label}</span>
                  <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-full bg-teal-50 text-teal-700 border border-teal-200">
                    {day.appts.length}
                  </span>
                </div>

                <div className="p-2 flex-1 space-y-2 overflow-y-auto max-h-[420px]">
                  {day.appts.length === 0 ? (
                    <div className="h-full min-h-[140px] flex items-center justify-center text-center p-2">
                      <span className="text-[11px] text-slate-400">Sin citas</span>
                    </div>
                  ) : (
                    day.appts.map((appt) => {
                      const timeStr = new Date(appt.starts_at).toLocaleTimeString("es-CO", {
                        hour: "2-digit",
                        minute: "2-digit",
                        hour12: true,
                        timeZone: "UTC",
                      })
                      const waUrl = buildWhatsAppReminderUrl({
                        phone: appt.patients?.phone,
                        patientName: appt.patients?.full_name || "Paciente",
                        startsAtIso: appt.starts_at,
                        dentistName: appt.profiles?.full_name,
                        branchName: appt.branches?.name,
                        reason: appt.reason,
                      })
                      return (
                        <div
                          key={appt.id}
                          className="p-2.5 rounded-xl border border-slate-200 bg-slate-50/70 hover:border-primary/50 hover:bg-teal-50/30 transition-all space-y-1.5 shadow-2xs"
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[10px] font-mono font-extrabold text-teal-800 bg-teal-50 px-1.5 py-0.5 rounded border border-teal-200 flex items-center gap-1">
                              <Clock className="w-2.5 h-2.5" />
                              {timeStr}
                            </span>
                            <StatusBadge status={appt.status} />
                          </div>
                          <Link
                            href={`/appointments/${appt.id}`}
                            className="block text-xs font-extrabold text-[#1E293B] hover:text-primary truncate"
                          >
                            {appt.patients?.full_name || "Paciente"}
                          </Link>
                          <p className="text-[10px] text-[#64748B] truncate">
                            {appt.reason || "Consulta"} · {appt.duration_minutes}m
                          </p>
                          {appt.profiles?.full_name && (
                            <p className="text-[10px] text-slate-500 truncate">
                              🩺 Dr(a). {appt.profiles.full_name}
                            </p>
                          )}
                          <div className="pt-1 flex items-center justify-between gap-1 border-t border-slate-200/70">
                            <div className="flex items-center gap-2">
                              {appt.patients?.id && (
                                <Link
                                  href={`/patients/${appt.patients.id}?appointmentId=${appt.id}`}
                                  className="text-[10px] font-extrabold text-white bg-primary hover:bg-primary/90 px-2 py-0.5 rounded-md"
                                >
                                  ▶ Atender
                                </Link>
                              )}
                              <Link
                                href={`/appointments/${appt.id}`}
                                className="text-[10px] font-bold text-primary hover:underline"
                              >
                                Ver →
                              </Link>
                            </div>
                            {waUrl && (
                              <a
                                href={waUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                title="Enviar recordatorio por WhatsApp"
                                className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-1.5 py-0.5 rounded-md transition-colors"
                              >
                                <MessageCircle className="w-2.5 h-2.5" />
                                <span>WA</span>
                              </a>
                            )}
                          </div>
                        </div>
                      )
                    })
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <>
          {/* Tabla de Citas */}
          <div className="bg-white border border-border rounded-2xl overflow-hidden shadow-xs">
            <Table>
              <TableHeader className="bg-slate-50/70 border-b border-border">
                <TableRow className="border-b border-border hover:bg-transparent">
                  <TableHead className="text-muted-foreground font-bold text-xs uppercase tracking-wider">Fecha y Hora</TableHead>
                  <TableHead className="text-muted-foreground font-bold text-xs uppercase tracking-wider">Paciente</TableHead>
                  <TableHead className="text-muted-foreground font-bold text-xs uppercase tracking-wider">Odontólogo</TableHead>
                  <TableHead className="text-muted-foreground font-bold text-xs uppercase tracking-wider">Sucursal</TableHead>
                  <TableHead className="text-muted-foreground font-bold text-xs uppercase tracking-wider">Estado</TableHead>
                  <TableHead className="text-muted-foreground font-bold text-xs uppercase tracking-wider">Motivo</TableHead>
                  <TableHead className="text-right text-muted-foreground font-bold text-xs uppercase tracking-wider">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedAppointments.length === 0 ? (
                  <TableRow className="border-b border-border hover:bg-transparent">
                    <TableCell colSpan={7} className="text-center py-12 text-muted-foreground">
                      <CalendarDays className="w-8 h-8 mx-auto text-[#94A3B8] mb-2" />
                      <p className="font-bold text-[#1E293B]">No se encontraron citas</p>
                      <p className="text-xs text-[#64748B] mt-0.5">
                        {search || statusFilter !== "all" || dentistFilter !== "all"
                          ? "Prueba cambiando o limpiando los filtros seleccionados."
                          : "Aún no hay citas registradas en el sistema."}
                      </p>
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedAppointments.map((appointment) => {
                    const waUrl = buildWhatsAppReminderUrl({
                      phone: appointment.patients?.phone,
                      patientName: appointment.patients?.full_name || "Paciente",
                      startsAtIso: appointment.starts_at,
                      dentistName: appointment.profiles?.full_name,
                      branchName: appointment.branches?.name,
                      reason: appointment.reason,
                    })
                    return (
                      <TableRow
                        key={appointment.id}
                        className="border-b border-border/60 hover:bg-slate-50/70 transition-colors"
                      >
                        <TableCell className="font-mono text-xs text-[#1E293B] font-semibold whitespace-nowrap">
                          {formatDateTime(appointment.starts_at)}
                        </TableCell>
                        <TableCell className="font-bold text-foreground">
                          <Link
                            href={`/patients/${appointment.patients?.id || ""}`}
                            className="hover:text-primary transition-colors"
                          >
                            {appointment.patients?.full_name ?? <span className="text-muted-foreground">—</span>}
                          </Link>
                        </TableCell>
                        <TableCell className="text-[#64748B] text-xs">
                          {appointment.profiles?.full_name ?? <span className="text-muted-foreground">—</span>}
                        </TableCell>
                        <TableCell className="text-[#64748B] text-xs font-medium">
                          {appointment.branches?.name ?? <span className="text-muted-foreground/60">—</span>}
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={appointment.status} />
                        </TableCell>
                        <TableCell className="text-[#64748B] text-xs max-w-[200px] truncate">
                          {appointment.reason || <span className="text-muted-foreground/60">—</span>}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1.5">
                            {appointment.patients?.id && (
                              <Link
                                href={`/patients/${appointment.patients.id}?appointmentId=${appointment.id}`}
                                className="inline-flex items-center justify-center bg-primary hover:bg-primary/90 text-white h-7 px-2.5 text-xs font-bold rounded-lg transition-colors"
                              >
                                ▶ Atender
                              </Link>
                            )}
                            {waUrl && (
                              <a
                                href={waUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                title="Recordatorio por WhatsApp"
                                className="inline-flex items-center justify-center text-emerald-700 hover:text-emerald-800 hover:bg-emerald-50 h-7 px-2 text-xs font-bold rounded-lg border border-emerald-200 transition-colors"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                              </a>
                            )}
                            <Link href={`/appointments/${appointment.id}`}>
                              <Button
                                type="button"
                                variant="ghost"
                                className="text-primary hover:text-primary/90 hover:bg-primary/10 h-7 px-2.5 text-xs font-bold rounded-lg"
                              >
                                Ver
                              </Button>
                            </Link>
                            <Link href={`/appointments/${appointment.id}/edit`}>
                              <Button
                                type="button"
                                variant="ghost"
                                className="text-muted-foreground hover:text-foreground hover:bg-slate-100 h-7 px-2.5 text-xs font-medium rounded-lg"
                              >
                                Editar
                              </Button>
                            </Link>
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })
                )}
              </TableBody>
            </Table>
          </div>

          {/* Controles de Paginación */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between bg-white border border-border p-4 rounded-2xl shadow-xs">
              <p className="text-xs text-muted-foreground">
                Mostrando <span className="font-bold text-foreground">{Math.min((currentPage - 1) * itemsPerPage + 1, filteredAppointments.length)}</span> a <span className="font-bold text-foreground">{Math.min(currentPage * itemsPerPage, filteredAppointments.length)}</span> de <span className="font-bold text-foreground">{filteredAppointments.length}</span> citas
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="text-foreground border-border hover:bg-slate-100 font-semibold text-xs rounded-xl"
                >
                  Anterior
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="text-foreground border-border hover:bg-slate-100 font-semibold text-xs rounded-xl"
                >
                  Siguiente
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
