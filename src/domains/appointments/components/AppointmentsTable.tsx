"use client"

import React, { useState, useMemo } from "react"
import Link from "next/link"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/components/ui/table"
import { Input } from "@/shared/components/ui/input"
import { Button } from "@/shared/components/ui/button"
import { StatusBadge } from "@/shared/components/ui/status-badge"
import { Search, X, CalendarDays, PlusCircle, Filter } from "lucide-react"

type AppointmentStatus = "programada" | "confirmada" | "completada" | "cancelada" | "no_asistio"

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
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value)
    setCurrentPage(1)
  }

  const filteredAppointments = useMemo(() => {
    const q = search.toLowerCase().trim()
    return initialAppointments.filter((a) => {
      const matchesStatus = statusFilter === "all" || a.status === statusFilter
      if (!matchesStatus) return false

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
  }, [initialAppointments, search, statusFilter])

  const totalPages = Math.ceil(filteredAppointments.length / itemsPerPage)
  const paginatedAppointments = filteredAppointments.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

  return (
    <div className="flex flex-col gap-4">
      {/* Controles de Búsqueda y Filtros Rápidos */}
      <div className="bg-white border border-border p-4 rounded-2xl shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row gap-3 justify-between items-center">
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

          <Link href="/appointments/new" className="w-full sm:w-auto shrink-0">
            <Button className="bg-primary hover:bg-primary/90 text-white w-full sm:w-auto font-bold text-xs shadow-xs rounded-xl flex items-center gap-1.5">
              <PlusCircle className="w-4 h-4" />
              <span>Nueva Cita</span>
            </Button>
          </Link>
        </div>

        {/* Status Filter Pill Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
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
                    {search || statusFilter !== "all"
                      ? "Prueba cambiando o limpiando los filtros seleccionados."
                      : "Aún no hay citas registradas en el sistema."}
                  </p>
                </TableCell>
              </TableRow>
            ) : (
              paginatedAppointments.map((appointment) => (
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
              ))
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
    </div>
  )
}
