"use client"

import React, { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { getAvailableSlotsForDentistAndDate, createAppointment, getBranchesForDentist } from "../actions"
import { createPatient } from "@/domains/patients/actions"
import { Button } from "@/shared/components/ui/button"
import { Alert, AlertDescription, AlertTitle } from "@/shared/components/ui/alert"
import {
  User,
  UserCheck,
  Building2,
  Calendar,
  Clock,
  Stethoscope,
  DollarSign,
  FileText,
  PlusCircle,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  AlertCircle,
  AlertTriangle,
  Search,
  X,
  CreditCard,
  Phone,
} from "lucide-react"

interface Patient {
  id: string
  full_name: string
  document_id: string
  phone?: string | null
  email?: string | null
}

interface Dentist {
  id: string
  full_name: string | null
}

interface Slot {
  starts_at: string
  duration_minutes: number
}

interface AllowedBranch {
  id: string
  name: string
}

interface AppointmentFormProps {
  patients: Patient[]
  dentists: Dentist[]
  allowedBranches?: AllowedBranch[]
  defaultBranchId?: string | null
  defaultDentistId?: string
  initialPatientId?: string
}

const PROCEDURE_PRESETS = [
  { label: "Valoración / 1ra Consulta", price: 50000 },
  { label: "Limpieza / Profilaxis", price: 90000 },
  { label: "Resina / Obturación", price: 120000 },
  { label: "Exodoncia Simple", price: 100000 },
  { label: "Endodoncia", price: 350000 },
  { label: "Control Ortodoncia", price: 80000 },
  { label: "Blanqueamiento Dental", price: 280000 },
  { label: "Urgencia Odontológica", price: 70000 },
]

export default function AppointmentForm({
  patients,
  dentists,
  allowedBranches,
  defaultBranchId,
  defaultDentistId,
  initialPatientId,
}: AppointmentFormProps) {
  const router = useRouter()

  // Form State
  const [localPatients, setLocalPatients] = useState<Patient[]>(patients)
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(() => {
    if (initialPatientId) {
      return patients.find(p => p.id === initialPatientId) || null
    }
    return null
  })
  const [patientSearch, setPatientSearch] = useState("")
  const [selectedDentistId, setSelectedDentistId] = useState(defaultDentistId || "")
  const [selectedDate, setSelectedDate] = useState("")
  const [slotPeriod, setSlotPeriod] = useState<"clinica" | "manana" | "tarde" | "all">("clinica")
  const [branchId, setBranchId] = useState(defaultBranchId || "")
  const [branchesList, setBranchesList] = useState<AllowedBranch[]>(allowedBranches || [])
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null)
  const [reason, setReason] = useState("")
  const [notes, setNotes] = useState("")
  const [amount, setAmount] = useState<number | "">("")

  // Quick Patient Modal State
  const [showQuickPatientModal, setShowQuickPatientModal] = useState(false)
  const [quickPatientName, setQuickPatientName] = useState("")
  const [quickPatientDoc, setQuickPatientDoc] = useState("")
  const [quickPatientPhone, setQuickPatientPhone] = useState("")
  const [quickPatientBirth, setQuickPatientBirth] = useState("")
  const [quickPatientError, setQuickPatientError] = useState<string | null>(null)
  const [creatingQuickPatient, setCreatingQuickPatient] = useState(false)

  // UI Control State
  const [slots, setSlots] = useState<Slot[]>([])
  const [loadingSlots, setLoadingSlots] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [showPatientResults, setShowPatientResults] = useState(false)

  // Filter patients based on search text using localPatients list
  const filteredPatients = patientSearch.trim() === ""
    ? []
    : localPatients.filter(p => 
        p.full_name.toLowerCase().includes(patientSearch.toLowerCase()) ||
        p.document_id.includes(patientSearch)
      ).slice(0, 5)

  const handleCreateQuickPatient = async () => {
    if (!quickPatientName.trim() || !quickPatientDoc.trim() || !quickPatientBirth) {
      setQuickPatientError("Todos los campos obligatorios (*) deben ser completados.")
      return
    }

    setCreatingQuickPatient(true)
    setQuickPatientError(null)

    try {
      const res = await createPatient({
        full_name: quickPatientName.trim(),
        document_id: quickPatientDoc.trim(),
        birth_date: quickPatientBirth,
        phone: quickPatientPhone.trim() || undefined,
        email: "",
        address: "",
        allergies: "",
        diseases: "",
        current_medications: "",
        medical_observations: "",
        branch_id: branchId,
      })

      if (res.success && res.data) {
        const newPatient: Patient = {
          id: res.data.id,
          full_name: res.data.full_name,
          document_id: res.data.document_id,
          phone: res.data.phone,
          email: res.data.email,
        }
        setLocalPatients((prev) => [newPatient, ...prev])
        setSelectedPatient(newPatient)
        setShowQuickPatientModal(false)

        setQuickPatientName("")
        setQuickPatientDoc("")
        setQuickPatientPhone("")
        setQuickPatientBirth("")
      } else {
        setQuickPatientError(res.error || "No se pudo crear el paciente.")
      }
    } catch (err) {
      console.error("Error al crear paciente rápido:", err)
      setQuickPatientError("Ocurrió un error inesperado al guardar el paciente.")
    } finally {
      setCreatingQuickPatient(false)
    }
  }

  // Effect to dynamically filter branches when a dentist is selected
  useEffect(() => {
    if (!selectedDentistId) return

    let isMounted = true

    async function updateBranchesForDentist() {
      try {
        const dentistBranches = await getBranchesForDentist(selectedDentistId)
        if (!isMounted) return

        if (allowedBranches && allowedBranches.length > 0) {
          const allowedIds = new Set(allowedBranches.map((b) => b.id))
          const filtered = dentistBranches.filter((db) => allowedIds.has(db.id))
          setBranchesList(filtered)
        } else {
          setBranchesList(dentistBranches)
        }
      } catch (err) {
        console.error("Error updating branches for dentist:", err)
      }
    }

    updateBranchesForDentist()

    return () => {
      isMounted = false
    }
  }, [selectedDentistId, allowedBranches])

  // Fetch slots whenever dentist or date changes
  useEffect(() => {
    if (!selectedDentistId || !selectedDate) return

    let isMounted = true

    async function fetchSlots() {
      setLoadingSlots(true)
      try {
        const fetchedSlots = await getAvailableSlotsForDentistAndDate(selectedDentistId, selectedDate)
        if (isMounted) {
          setSlots(fetchedSlots)
        }
      } catch (err) {
        console.error("Failed to fetch slots:", err)
        if (isMounted) {
          setSlots([])
        }
      } finally {
        if (isMounted) {
          setLoadingSlots(false)
        }
      }
    }

    fetchSlots()

    return () => {
      isMounted = false
    }
  }, [selectedDentistId, selectedDate])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!selectedPatient || !selectedDentistId || !selectedDate || !selectedSlot) {
      setErrorMsg("Debes completar todos los datos obligatorios del turno (paciente, odontólogo, fecha y horario).")
      return
    }

    setSubmitting(true)
    setErrorMsg(null)

    try {
      const res = await createAppointment({
        patient_id: selectedPatient.id,
        dentist_id: selectedDentistId,
        starts_at: selectedSlot.starts_at,
        duration_minutes: selectedSlot.duration_minutes,
        status: "programada",
        reason,
        notes,
        branch_id: branchId,
        amount: amount === "" ? null : Number(amount),
      })

      if (res.success) {
        router.push("/appointments")
        router.refresh()
      } else {
        setErrorMsg(res.error || "Error al programar la cita.")
        setSubmitting(false)
      }
    } catch (err) {
      console.error("Error creating appointment:", err)
      setErrorMsg("Ocurrió un error inesperado al intentar guardar la cita.")
      setSubmitting(false)
    }
  }

  const formatSlotTime = (isoString: string) => {
    try {
      const date = new Date(isoString)
      return date.toLocaleTimeString("es-CO", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
        timeZone: "UTC",
      })
    } catch {
      return isoString
    }
  }

  const todayStr = new Date().toISOString().split("T")[0]

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6 max-w-5xl mx-auto pb-12">
      {errorMsg && (
        <Alert variant="destructive" className="bg-red-50 border border-red-200 text-red-800 rounded-2xl p-4 shadow-sm">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
          <div>
            <AlertTitle className="font-bold text-sm">Error al Agendar Cita</AlertTitle>
            <AlertDescription className="text-xs text-red-700 mt-0.5">{errorMsg}</AlertDescription>
          </div>
        </Alert>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Columna Izquierda: Paso 1 (Paciente, Odontólogo y Fecha) */}
        <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-7 shadow-xs relative overflow-visible border-t-4 border-t-teal-500 flex flex-col justify-between">
          <div className="space-y-6">
            
            {/* Header del bloque */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-teal-50 text-teal-600 border border-teal-100 flex items-center justify-center shrink-0">
                  <UserCheck className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-[#1E293B] tracking-tight">
                    Paciente y Odontólogo
                  </h2>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    Selecciona al paciente y profesional a cargo.
                  </p>
                </div>
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-teal-50 text-teal-700 border border-teal-200">
                Paso 1
              </span>
            </div>

            {/* Inputs de Paso 1 */}
            <div className="space-y-4">
              
              {/* Seleccionar Paciente */}
              <div className="space-y-1.5 relative">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                    <span>Paciente Tratante</span>
                    <span className="text-red-500">*</span>
                  </label>
                  {!selectedPatient && (
                    <button
                      type="button"
                      onClick={() => setShowQuickPatientModal(true)}
                      className="text-xs font-bold text-primary hover:underline cursor-pointer flex items-center gap-1"
                    >
                      <PlusCircle className="w-3.5 h-3.5" />
                      <span>+ Crear Paciente Rápido</span>
                    </button>
                  )}
                </div>

                {selectedPatient ? (
                  <div className="flex items-center justify-between p-3.5 bg-teal-50/50 border border-teal-200 rounded-2xl">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center font-bold text-sm">
                        {selectedPatient.full_name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-extrabold text-[#1E293B] text-xs">{selectedPatient.full_name}</p>
                        <p className="text-[11px] text-[#64748B]">Doc: {selectedPatient.document_id}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedPatient(null)
                        setPatientSearch("")
                        setSelectedSlot(null)
                      }}
                      className="text-slate-600 hover:text-slate-900 bg-white border border-slate-200 hover:bg-slate-50 text-xs font-bold px-3 py-1.5 rounded-xl transition-all shadow-3xs cursor-pointer"
                    >
                      Cambiar
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="relative">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        placeholder="Buscar por nombre o número de cédula..."
                        value={patientSearch}
                        onChange={(e) => {
                          setPatientSearch(e.target.value)
                          setShowPatientResults(true)
                        }}
                        onFocus={() => setShowPatientResults(true)}
                        className="w-full bg-slate-50/50 border border-slate-200 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-[#1E293B] placeholder:text-slate-400/80 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all font-medium"
                      />
                    </div>
                    {showPatientResults && filteredPatients.length > 0 && (
                      <div className="absolute top-[calc(100%+4px)] left-0 right-0 bg-white border border-slate-200 rounded-2xl shadow-xl z-50 overflow-hidden divide-y divide-slate-100">
                        {filteredPatients.map(p => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => {
                              setSelectedPatient(p)
                              setShowPatientResults(false)
                            }}
                            className="w-full text-left px-4 py-3 hover:bg-teal-50/50 transition-colors flex items-center justify-between cursor-pointer"
                          >
                            <div>
                              <span className="font-bold text-xs text-[#1E293B] block">{p.full_name}</span>
                              <span className="text-[11px] text-[#64748B]">Cédula: {p.document_id}</span>
                            </div>
                            <span className="text-xs font-bold text-teal-600">Seleccionar →</span>
                          </button>
                        ))}
                      </div>
                    )}
                    {showPatientResults && patientSearch.trim() !== "" && filteredPatients.length === 0 && (
                      <div className="absolute top-[calc(100%+4px)] left-0 right-0 bg-white border border-slate-200 rounded-2xl shadow-xl z-50 p-4 text-xs text-[#64748B] text-center">
                        No se encontraron pacientes coincidentes.
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* Odontólogo */}
              <div className="space-y-1.5">
                <label htmlFor="dentist" className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                  <span>Odontólogo Tratante</span>
                  <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Stethoscope className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    id="dentist"
                    value={selectedDentistId}
                    onChange={(e) => {
                      setSelectedDentistId(e.target.value)
                      setSelectedSlot(null)
                    }}
                    className="w-full bg-slate-50/50 border border-slate-200 text-[#1E293B] rounded-xl pl-10 pr-3.5 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all cursor-pointer font-medium"
                  >
                    <option value="" disabled>Seleccione un profesional de la salud...</option>
                    {dentists.map(d => (
                      <option key={d.id} value={d.id}>
                        🩺 Dr(a). {d.full_name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Sucursal */}
              <div className="space-y-1.5">
                <label htmlFor="branch" className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-teal-600" />
                  <span>Sucursal Asignada</span>
                </label>
                <select
                  id="branch"
                  value={branchId}
                  onChange={(e) => setBranchId(e.target.value)}
                  className="w-full bg-slate-50/50 border border-slate-200 text-[#1E293B] rounded-xl px-3.5 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all cursor-pointer font-semibold"
                >
                  <option value="">Sin sucursal asignada</option>
                  {branchesList.map(b => (
                    <option key={b.id} value={b.id}>
                      🏢 {b.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Fecha */}
              <div className="space-y-1.5">
                <label htmlFor="date" className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                  <span>Fecha de la Cita</span>
                  <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="date"
                    type="date"
                    min={todayStr}
                    value={selectedDate}
                    onChange={(e) => {
                      setSelectedDate(e.target.value)
                      setSelectedSlot(null)
                    }}
                    className="w-full bg-slate-50/50 border border-slate-200 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all font-medium"
                  />
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {[
                    { label: "Hoy", days: 0 },
                    { label: "Mañana", days: 1 },
                    { label: "En 8 días", days: 8 },
                    { label: "En 1 mes", days: 30 },
                  ].map((quick) => {
                    const d = new Date()
                    d.setDate(d.getDate() + quick.days)
                    const iso = d.toISOString().split("T")[0]
                    const isActive = selectedDate === iso
                    return (
                      <button
                        key={quick.label}
                        type="button"
                        onClick={() => {
                          setSelectedDate(iso)
                          setSelectedSlot(null)
                        }}
                        className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border transition-colors cursor-pointer ${
                          isActive
                            ? "bg-teal-600 text-white border-teal-600"
                            : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-teal-50 hover:text-teal-800"
                        }`}
                      >
                        {quick.label}
                      </button>
                    )
                  })}
                </div>
              </div>

            </div>
          </div>
        </div>

        {/* Columna Derecha: Paso 2 (Horarios Disponibles) */}
        <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-7 shadow-xs relative overflow-hidden border-t-4 border-t-blue-500 flex flex-col justify-between">
          <div className="space-y-6">
            
            {/* Header del bloque */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center shrink-0">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-[#1E293B] tracking-tight">
                    Horarios Disponibles
                  </h2>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    Bloques calculados automáticamente por disponibilidad.
                  </p>
                </div>
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                Paso 2
              </span>
            </div>

            {/* Selector de Slots */}
            <div className="min-h-[240px] flex flex-col justify-center">
              {!selectedDentistId || !selectedDate ? (
                <div className="text-center py-10 px-4 text-[#64748B] text-xs border-2 border-dashed border-slate-200 rounded-2xl space-y-2">
                  <Clock className="w-8 h-8 text-slate-300 mx-auto" />
                  <p className="font-bold text-[#1E293B]">Selección pendiente</p>
                  <p>Selecciona odontólogo y fecha para ver los horarios disponibles.</p>
                </div>
              ) : loadingSlots ? (
                <div className="flex flex-col items-center gap-3 py-10 text-[#64748B]">
                  <Loader2 className="w-6 h-6 text-primary animate-spin" />
                  <p className="text-xs font-semibold">Calculando disponibilidad en tiempo real...</p>
                </div>
              ) : slots.length === 0 ? (
                <div className="text-center py-10 text-amber-800 text-xs border border-amber-200 bg-amber-50/50 rounded-2xl px-4 space-y-1">
                  <AlertTriangle className="w-6 h-6 text-amber-600 mx-auto mb-1" />
                  <p className="font-bold">Sin cupos disponibles</p>
                  <p>No hay bloques libres para este día con el profesional seleccionado.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {/* Filtro rápido por jornada clínica */}
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { id: "clinica", label: "Jornada (7am–7pm)" },
                      { id: "manana", label: "☀️ Mañana" },
                      { id: "tarde", label: "🌤️ Tarde" },
                      { id: "all", label: "🌙 24h" },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setSlotPeriod(tab.id as "clinica" | "manana" | "tarde" | "all")}
                        className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border transition-colors cursor-pointer ${
                          slotPeriod === tab.id
                            ? "bg-blue-600 text-white border-blue-600"
                            : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-3 gap-2.5 max-h-[240px] overflow-y-auto pr-1">
                    {slots
                      .filter((slot) => {
                        const h = new Date(slot.starts_at).getUTCHours()
                        if (slotPeriod === "clinica") return h >= 7 && h < 19
                        if (slotPeriod === "manana") return h >= 6 && h < 12
                        if (slotPeriod === "tarde") return h >= 12 && h < 19
                        return true
                      })
                      .map((slot) => {
                        const isSelected = selectedSlot?.starts_at === slot.starts_at
                        return (
                          <button
                            key={slot.starts_at}
                            type="button"
                            onClick={() => setSelectedSlot(slot)}
                            className={`py-2.5 px-3 text-xs font-extrabold rounded-xl text-center transition-all cursor-pointer ${
                              isSelected
                                ? "bg-primary text-white shadow-md scale-102"
                                : "bg-slate-50 border border-slate-200 text-[#1E293B] hover:bg-slate-100"
                            }`}
                          >
                            {formatSlotTime(slot.starts_at)}
                          </button>
                        )
                      })}
                  </div>
                </div>
              )}
            </div>

          </div>
        </div>

      </div>

      {/* Bloque 3: Detalles Clínicos de la Cita */}
      <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-7 shadow-xs relative overflow-hidden border-t-4 border-t-violet-500">
        <div className="space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-violet-50 text-violet-600 border border-violet-100 flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-[#1E293B] tracking-tight">
                  Detalles del Procedimiento
                </h2>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Especifica el motivo de consulta, presupuesto preliminar y notas.
                </p>
              </div>
            </div>
            <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-violet-50 text-violet-700 border border-violet-200">
              Paso 3
            </span>
          </div>

          <div className="space-y-2 mb-4">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
              Procedimientos Frecuentes (1 clic)
            </span>
            <div className="flex flex-wrap gap-1.5">
              {PROCEDURE_PRESETS.map((proc) => (
                <button
                  key={proc.label}
                  type="button"
                  disabled={!selectedSlot}
                  onClick={() => {
                    setReason(proc.label)
                    setAmount(proc.price)
                  }}
                  className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-violet-50 text-violet-800 hover:bg-violet-100 border border-violet-200 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  + {proc.label} (${(proc.price / 1000).toFixed(0)}K)
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Motivo de la Cita */}
            <div className="space-y-1.5">
              <label htmlFor="reason" className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Motivo de la Cita
              </label>
              <div className="relative">
                <Stethoscope className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="reason"
                  disabled={!selectedSlot}
                  type="text"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Ej: Valoración inicial, Resina en pieza 16, Profilaxis..."
                  className="w-full bg-slate-50/50 border border-slate-200 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-[#1E293B] placeholder:text-slate-400/80 focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all font-medium disabled:opacity-40"
                />
              </div>
            </div>

            {/* Valor estimado */}
            <div className="space-y-1.5">
              <label htmlFor="amount" className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Valor Total del Tratamiento (COP)
              </label>
              <div className="relative">
                <DollarSign className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="amount"
                  type="number"
                  min={0}
                  disabled={!selectedSlot}
                  value={amount}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value)
                    setAmount(isNaN(val) ? "" : val)
                  }}
                  placeholder="Ej: 150000"
                  className="w-full bg-slate-50/50 border border-slate-200 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-[#1E293B] placeholder:text-slate-400/80 focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all font-medium font-mono disabled:opacity-40"
                />
              </div>
            </div>

            {/* Observaciones */}
            <div className="md:col-span-2 space-y-1.5">
              <label htmlFor="notes" className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Notas Clínicas / Observaciones
              </label>
              <textarea
                id="notes"
                disabled={!selectedSlot}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Notas adicionales o requerimientos para la cita..."
                rows={2}
                className="w-full bg-slate-50/50 border border-slate-200 rounded-xl p-3 text-xs outline-none focus:bg-white focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all placeholder:text-slate-400/80 font-medium disabled:opacity-40"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Control Bar Inferior */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-xs flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => router.back()}
          disabled={submitting}
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-4 py-2.5 rounded-xl transition-all disabled:opacity-50 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Cancelar</span>
        </button>

        <Button
          type="submit"
          disabled={submitting || !selectedPatient || !selectedDentistId || !selectedDate || !selectedSlot}
          className="inline-flex items-center gap-2 bg-primary hover:bg-primary/95 text-white font-extrabold text-xs px-6 py-2.5 rounded-xl transition-all shadow-md hover:scale-102 disabled:opacity-50 cursor-pointer"
        >
          {submitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Programando Cita...</span>
            </>
          ) : (
            <>
              <CheckCircle2 className="w-4 h-4" />
              <span>Programar Cita</span>
            </>
          )}
        </Button>
      </div>

      {/* Quick Patient Modal */}
      {showQuickPatientModal && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-7 shadow-2xl w-full max-w-md space-y-5 animate-in fade-in zoom-in-95 text-foreground">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-teal-50 text-teal-600 border border-teal-100 flex items-center justify-center">
                  <User className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-extrabold text-[#1E293B]">
                  Registrar Paciente Rápido
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowQuickPatientModal(false)
                  setQuickPatientError(null)
                }}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {quickPatientError && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-800 text-xs font-semibold rounded-xl flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                <span>{quickPatientError}</span>
              </div>
            )}

            <div className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1">
                  <span>Nombre Completo</span>
                  <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <User className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Ej: María Camila López"
                    value={quickPatientName}
                    onChange={(e) => setQuickPatientName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs text-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 font-medium"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1">
                  <span>Cédula / Documento</span>
                  <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <CreditCard className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Ej: 1061700200"
                    value={quickPatientDoc}
                    onChange={(e) => setQuickPatientDoc(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs text-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Teléfono Móvil</label>
                <div className="relative">
                  <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Ej: 3123456789"
                    value={quickPatientPhone}
                    onChange={(e) => setQuickPatientPhone(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs text-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 font-medium"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1">
                  <span>Fecha de Nacimiento</span>
                  <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Calendar className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="date"
                    value={quickPatientBirth}
                    onChange={(e) => setQuickPatientBirth(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs text-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 font-medium"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowQuickPatientModal(false)}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer transition-colors"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleCreateQuickPatient}
                disabled={creatingQuickPatient || !quickPatientName || !quickPatientDoc || !quickPatientBirth}
                className="px-4 py-2 text-xs font-extrabold bg-primary hover:bg-primary/95 text-white rounded-xl shadow-md disabled:opacity-50 cursor-pointer transition-all flex items-center gap-1.5"
              >
                {creatingQuickPatient ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Creando...</span>
                  </>
                ) : (
                  <span>Crear y Seleccionar</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </form>
  )
}
