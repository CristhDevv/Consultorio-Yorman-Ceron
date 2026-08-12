"use client"

import React, { useState, useMemo } from "react"
import Link from "next/link"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/components/ui/table"
import { Input } from "@/shared/components/ui/input"
import { Button } from "@/shared/components/ui/button"
import { Search, X, Users, PlusCircle, AlertTriangle, ShieldAlert } from "lucide-react"

interface Patient {
  id: string
  full_name: string
  document_id: string
  phone: string | null
  email: string | null
  birth_date: string
  allergies: string | null
  diseases: string | null
  branches?: {
    id: string
    name: string
  } | null
}

interface PatientTableProps {
  initialPatients: Patient[]
}

export default function PatientTable({ initialPatients }: PatientTableProps) {
  const [search, setSearch] = useState("")
  const [filterAlertsOnly, setFilterAlertsOnly] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value)
    setCurrentPage(1)
  }

  const filteredPatients = useMemo(() => {
    const q = search.toLowerCase().trim()
    return initialPatients.filter((p) => {
      const hasAllergies = p.allergies && p.allergies.trim().length > 0
      const hasDiseases = p.diseases && p.diseases.trim().length > 0
      const hasMedicalAlert = hasAllergies || hasDiseases

      if (filterAlertsOnly && !hasMedicalAlert) return false

      if (!q) return true

      return (
        p.full_name.toLowerCase().includes(q) ||
        p.document_id.includes(q) ||
        (p.phone && p.phone.includes(q)) ||
        (p.email && p.email.toLowerCase().includes(q))
      )
    })
  }, [initialPatients, search, filterAlertsOnly])

  const totalPages = Math.ceil(filteredPatients.length / itemsPerPage)
  const paginatedPatients = filteredPatients.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

  const alertCount = initialPatients.filter(
    (p) => (p.allergies && p.allergies.trim().length > 0) || (p.diseases && p.diseases.trim().length > 0)
  ).length

  return (
    <div className="flex flex-col gap-4">
      {/* Controles de Búsqueda y Acción */}
      <div className="bg-white border border-border p-4 rounded-2xl shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row gap-3 justify-between items-center">
          <div className="relative w-full sm:max-w-md">
            <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              type="text"
              value={search}
              onChange={handleSearchChange}
              placeholder="Buscar por nombre, cédula, teléfono o email..."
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

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={() => {
                setFilterAlertsOnly((prev) => !prev)
                setCurrentPage(1)
              }}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                filterAlertsOnly
                  ? "bg-red-50 text-red-700 border border-red-200"
                  : "bg-slate-50 text-[#64748B] border border-slate-200 hover:bg-slate-100"
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Con Alertas Médicas</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-red-100 text-red-800 font-mono">
                {alertCount}
              </span>
            </button>

            <Link href="/patients/new" className="shrink-0">
              <Button className="bg-primary hover:bg-primary/90 text-white font-bold text-xs shadow-xs rounded-xl flex items-center gap-1.5">
                <PlusCircle className="w-4 h-4" />
                <span>Nuevo Paciente</span>
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Tabla de Pacientes */}
      <div className="bg-white border border-border rounded-2xl overflow-hidden shadow-xs">
        <Table>
          <TableHeader className="bg-slate-50/70 border-b border-border">
            <TableRow className="border-b border-border hover:bg-transparent">
              <TableHead className="text-muted-foreground font-bold text-xs uppercase tracking-wider">Paciente</TableHead>
              <TableHead className="text-muted-foreground font-bold text-xs uppercase tracking-wider">Identificación</TableHead>
              <TableHead className="text-muted-foreground font-bold text-xs uppercase tracking-wider">Sucursal</TableHead>
              <TableHead className="text-muted-foreground font-bold text-xs uppercase tracking-wider">Contacto</TableHead>
              <TableHead className="text-muted-foreground font-bold text-xs uppercase tracking-wider">F. Nacimiento</TableHead>
              <TableHead className="text-muted-foreground font-bold text-xs uppercase tracking-wider">Alertas Médicas</TableHead>
              <TableHead className="text-right text-muted-foreground font-bold text-xs uppercase tracking-wider">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedPatients.length === 0 ? (
              <TableRow className="border-b border-border hover:bg-transparent">
                <TableCell colSpan={7} className="text-center py-12 text-muted-foreground">
                  <Users className="w-8 h-8 mx-auto text-[#94A3B8] mb-2" />
                  <p className="font-bold text-[#1E293B]">No se encontraron pacientes</p>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    {search || filterAlertsOnly
                      ? "Intenta con otro término o desactiva los filtros."
                      : "Aún no hay pacientes registrados en esta sucursal."}
                  </p>
                </TableCell>
              </TableRow>
            ) : (
              paginatedPatients.map((patient) => {
                const hasAllergies = patient.allergies && patient.allergies.trim().length > 0
                const hasDiseases = patient.diseases && patient.diseases.trim().length > 0

                return (
                  <TableRow
                    key={patient.id}
                    className="border-b border-border/60 hover:bg-slate-50/70 transition-colors"
                  >
                    <TableCell className="font-bold text-foreground">
                      <div className="flex items-center gap-2.5">
                        <div
                          className="w-7 h-7 rounded-full flex items-center justify-center text-white text-[11px] font-bold shrink-0"
                          style={{ background: "linear-gradient(135deg, #00C8B4 0%, #00A896 100%)" }}
                        >
                          {patient.full_name.charAt(0).toUpperCase()}
                        </div>
                        <Link
                          href={`/patients/${patient.id}`}
                          className="hover:text-primary transition-colors truncate"
                        >
                          {patient.full_name}
                        </Link>
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-xs text-[#1E293B]">
                      {patient.document_id}
                    </TableCell>
                    <TableCell className="text-[#64748B] text-xs font-semibold">
                      {patient.branches?.name ?? <span className="text-muted-foreground/60">—</span>}
                    </TableCell>
                    <TableCell className="text-[#64748B] text-xs">
                      <div>
                        <p>{patient.phone || "—"}</p>
                        {patient.email && (
                          <p className="text-[10px] text-[#94A3B8] truncate">{patient.email}</p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-[#64748B] text-xs">
                      {patient.birth_date}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1.5 flex-wrap">
                        {hasAllergies && (
                          <span className="bg-red-50 border border-red-200 text-red-700 text-[10px] px-2 py-0.5 rounded-full font-bold uppercase inline-flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                            Alergia
                          </span>
                        )}
                        {hasDiseases && (
                          <span className="bg-amber-50 border border-amber-200 text-amber-700 text-[10px] px-2 py-0.5 rounded-full font-bold uppercase inline-flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                            Enfermedad
                          </span>
                        )}
                        {!hasAllergies && !hasDiseases && (
                          <span className="text-emerald-600 text-xs font-medium inline-flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                            Sin alertas
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1.5">
                        <Link href={`/patients/${patient.id}`}>
                          <Button
                            variant="ghost"
                            className="text-primary hover:text-primary/90 hover:bg-primary/10 h-7 px-2.5 text-xs font-bold rounded-lg"
                          >
                            Ver
                          </Button>
                        </Link>
                        <Link href={`/patients/${patient.id}/edit`}>
                          <Button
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
            Mostrando <span className="font-bold text-foreground">{Math.min((currentPage - 1) * itemsPerPage + 1, filteredPatients.length)}</span> a <span className="font-bold text-foreground">{Math.min(currentPage * itemsPerPage, filteredPatients.length)}</span> de <span className="font-bold text-foreground">{filteredPatients.length}</span> pacientes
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
