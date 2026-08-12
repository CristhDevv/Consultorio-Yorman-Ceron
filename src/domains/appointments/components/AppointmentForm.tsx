"use client"

import React, { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { getAvailableSlotsForDentistAndDate, createAppointment, getBranchesForDentist } from "../actions"
import { createPatient } from "@/domains/patients/actions"
import { Button } from "@/shared/components/ui/button"
import { Input } from "@/shared/components/ui/input"
import { Label } from "@/shared/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card"
import { Alert, AlertDescription, AlertTitle } from "@/shared/components/ui/alert"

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
  initialPatientId?: string
}


export default function AppointmentForm({ patients, dentists, allowedBranches, defaultBranchId, initialPatientId }: AppointmentFormProps) {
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
  const [selectedDentistId, setSelectedDentistId] = useState("")
  const [selectedDate, setSelectedDate] = useState("")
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
        phone: quickPatientPhone.trim(),
        email: "",
        birth_date: quickPatientBirth,
        address: "",
        allergies: "",
        diseases: "",
        current_medications: "",
        medical_observations: "",
        branch_id: branchId || defaultBranchId || "",
      })

      if (res.success && res.data) {
        const newPat = {
          id: res.data.id,
          full_name: res.data.full_name,
          document_id: res.data.document_id,
          phone: res.data.phone,
          email: res.data.email,
        }
        setLocalPatients((prev) => [newPat, ...prev])
        setSelectedPatient(newPat)

        // Clear values
        setQuickPatientName("")
        setQuickPatientDoc("")
        setQuickPatientPhone("")
        setQuickPatientBirth("")
        setShowQuickPatientModal(false)
      } else {
        setQuickPatientError(res.error || "Ocurrió un error al guardar el paciente.")
      }
    } catch (err) {
      console.error("Error creating quick patient:", err)
      setQuickPatientError("Error inesperado al conectar con el servidor.")
    } finally {
      setCreatingQuickPatient(false)
    }
  }

  // Fetch slots and dentist branches when dentist and date change
  useEffect(() => {
    async function updateDentistData() {
      if (!selectedDentistId) {
        setBranchesList(allowedBranches || [])
        if (branchId && !(allowedBranches || []).some(b => b.id === branchId)) {
          setBranchId("")
        }
        setSlots([])
        setSelectedSlot(null)
        return
      }

      // 1. Fetch branches for the selected dentist
      try {
        setErrorMsg(null)
        const dentistBranches = await getBranchesForDentist(selectedDentistId)
        setBranchesList(dentistBranches)
        // Check if currently selected branchId is still valid for this dentist
        if (branchId && !dentistBranches.some(b => b.id === branchId)) {
          setBranchId("")
        }
      } catch (err) {
        console.error("Error loading branches for dentist:", err)
        setErrorMsg("Ocurrió un error al cargar las sucursales del odontólogo seleccionado. Por favor, reintenta.")
        setBranchesList([])
      }

      // 2. Fetch slots if date is selected
      if (!selectedDate) {
        setSlots([])
        setSelectedSlot(null)
        return
      }

      setLoadingSlots(true)
      setSelectedSlot(null)
      setErrorMsg(null)

      try {
        const available = await getAvailableSlotsForDentistAndDate(selectedDentistId, selectedDate)
        setSlots(available)
      } catch (err) {
        console.error("Error loading available slots:", err)
        setErrorMsg("Ocurrió un error al cargar los horarios disponibles. Por favor, reintenta.")
        setSlots([])
      } finally {
        setLoadingSlots(false)
      }
    }

    updateDentistData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDentistId, selectedDate, allowedBranches])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedPatient || !selectedDentistId || !selectedDate || !selectedSlot) return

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
        timeZone: "UTC", // Slots are stored and returned in UTC
      })
    } catch {
      return isoString
    }
  }

  // Get current date string in YYYY-MM-DD format for min-date attribute
  const todayStr = new Date().toISOString().split("T")[0]

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6 max-w-4xl mx-auto">
      {errorMsg && (
        <Alert variant="destructive" className="bg-red-50 border-red-200 text-red-750">
          <AlertTitle>Error en la cita</AlertTitle>
          <AlertDescription>{errorMsg}</AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Columna Izquierda: Selección de Paciente, Odontólogo y Fecha */}
        <div className="flex flex-col gap-6">
          <Card className="bg-white border-border text-foreground shadow-sm overflow-visible">
            <CardHeader>
              <CardTitle className="text-foreground text-lg font-bold">Paso 1: Paciente y Profesional</CardTitle>
              <CardDescription className="text-muted-foreground">
                Selecciona la persona que recibirá la atención y el profesional a cargo.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-5">
              {/* Paciente */}
              <div className="flex flex-col gap-1.5 relative">
                <div className="flex items-center justify-between">
                  <Label className="text-foreground font-medium">Paciente *</Label>
                  {!selectedPatient && (
                    <button
                      type="button"
                      onClick={() => setShowQuickPatientModal(true)}
                      className="text-xs font-bold text-primary hover:underline cursor-pointer"
                    >
                      + Crear Paciente Rápido
                    </button>
                  )}
                </div>
                {selectedPatient ? (
                  <div className="flex items-center justify-between p-3 bg-muted/20 border border-border rounded-lg">
                    <div>
                      <p className="font-semibold text-foreground text-sm">{selectedPatient.full_name}</p>
                      <p className="text-xs text-muted-foreground">Doc: {selectedPatient.document_id}</p>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => {
                        setSelectedPatient(null)
                        setPatientSearch("")
                        setSelectedSlot(null)
                      }}
                      className="text-muted-foreground hover:text-foreground hover:bg-muted text-xs px-2 h-7"
                    >
                      Cambiar
                    </Button>
                  </div>
                ) : (
                  <>
                    <Input
                      type="text"
                      placeholder="Buscar por nombre o número de cédula..."
                      value={patientSearch}
                      onChange={(e) => {
                        setPatientSearch(e.target.value)
                        setShowPatientResults(true)
                      }}
                      onFocus={() => setShowPatientResults(true)}
                      className="bg-white border-border text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 text-sm"
                    />
                    {showPatientResults && filteredPatients.length > 0 && (
                      <div className="absolute top-[calc(100%+4px)] left-0 right-0 bg-white border border-border rounded-lg shadow-lg z-50 overflow-hidden">
                        {filteredPatients.map(p => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => {
                              setSelectedPatient(p)
                              setShowPatientResults(false)
                            }}
                            className="w-full text-left px-4 py-2.5 text-sm text-foreground hover:bg-muted border-b border-border last:border-0 transition-colors"
                          >
                            <span className="font-semibold text-foreground block">{p.full_name}</span>
                            <span className="text-xs text-muted-foreground">Cédula: {p.document_id}</span>
                          </button>
                        ))}
                      </div>
                    )}
                    {showPatientResults && patientSearch.trim() !== "" && filteredPatients.length === 0 && (
                      <div className="absolute top-[calc(100%+4px)] left-0 right-0 bg-white border border-border rounded-lg shadow-lg z-50 p-3 text-xs text-muted-foreground text-center">
                        No se encontraron pacientes que coincidan.
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* Odontólogo */}
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="dentist" className="text-foreground font-medium">Odontólogo *</Label>
                <select
                  id="dentist"
                  value={selectedDentistId}
                  onChange={(e) => {
                    setSelectedDentistId(e.target.value)
                    setSelectedSlot(null)
                  }}
                  className="w-full bg-white border border-border text-foreground rounded-lg p-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors"
                >
                  <option value="" disabled>Seleccione un odontólogo...</option>
                  {dentists.map(d => (
                    <option key={d.id} value={d.id}>
                      {d.full_name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Sucursal */}
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="branch" className="text-foreground font-medium">Sucursal</Label>
                <select
                  id="branch"
                  value={branchId}
                  onChange={(e) => setBranchId(e.target.value)}
                  className="w-full bg-white border border-border text-foreground rounded-lg p-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors"
                >
                  <option value="">Sin sucursal asignada</option>
                  {branchesList.map(b => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Fecha */}
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="date" className="text-foreground font-medium">Fecha de la Cita *</Label>
                <Input
                  id="date"
                  type="date"
                  min={todayStr}
                  value={selectedDate}
                  onChange={(e) => {
                    setSelectedDate(e.target.value)
                    setSelectedSlot(null)
                  }}
                  className="bg-white border-border text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 text-sm"
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Columna Derecha: Selección de Horario */}
        <div className="flex flex-col gap-6">
          <Card className="bg-white border-border text-foreground h-full flex flex-col shadow-sm">
            <CardHeader>
              <CardTitle className="text-foreground text-lg font-bold">Paso 2: Horarios Disponibles</CardTitle>
              <CardDescription className="text-muted-foreground">
                Selecciona la hora de la consulta según la disponibilidad.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col justify-center">
              {!selectedDentistId || !selectedDate ? (
                <div className="text-center py-10 text-muted-foreground text-sm border-2 border-dashed border-border rounded-xl">
                  Selecciona odontólogo y fecha para ver los horarios disponibles.
                </div>
              ) : loadingSlots ? (
                <div className="flex flex-col items-center gap-3 py-10 text-muted-foreground">
                  <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                  <p className="text-sm">Buscando bloques de tiempo disponibles...</p>
                </div>
              ) : slots.length === 0 ? (
                <div className="text-center py-10 text-amber-700 text-sm border border-amber-250 bg-amber-50 rounded-xl px-4">
                  No hay horarios disponibles para esta fecha con el odontólogo seleccionado. Por favor intenta con otro día u otro profesional.
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-2.5 max-h-[280px] overflow-y-auto pr-1">
                  {slots.map((slot) => {
                    const isSelected = selectedSlot?.starts_at === slot.starts_at
                    return (
                      <button
                        key={slot.starts_at}
                        type="button"
                        onClick={() => setSelectedSlot(slot)}
                        className={`py-2 px-3 text-xs font-semibold rounded-lg text-center transition-all ${
                          isSelected
                            ? "bg-primary text-white font-bold shadow-xs scale-[1.02]"
                            : "bg-white border border-border text-foreground hover:bg-muted"
                        }`}
                      >
                        {formatSlotTime(slot.starts_at)}
                      </button>
                    )
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Fila Inferior: Detalles de la Cita (Motivo y Notas) */}
      <Card className="bg-white border-border text-foreground shadow-sm">
        <CardHeader>
          <CardTitle className="text-foreground text-lg font-bold">Paso 3: Detalles Médicos</CardTitle>
          <CardDescription className="text-muted-foreground">
            Añade el motivo de la consulta y observaciones iniciales.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="reason" className="text-foreground font-medium">Motivo de la Cita</Label>
            <Input
              id="reason"
              disabled={!selectedSlot}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Ej: Limpieza dental, dolor de muela, calza..."
              className="bg-white border-border text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="amount" className="text-foreground font-medium">Costo / Valor del Procedimiento (COP)</Label>
            <Input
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
              className="bg-white border-border text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="notes" className="text-foreground font-medium">Notas / Observaciones</Label>
            <textarea
              id="notes"
              disabled={!selectedSlot}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Cualquier información complementaria útil..."
              rows={3}
              className="w-full bg-white border border-border text-foreground rounded-lg p-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:opacity-50 disabled:cursor-not-allowed transition-colors placeholder-muted-foreground/60 resize-none"
            />
          </div>
        </CardContent>
      </Card>

      {/* Botones de Control */}
      <div className="flex justify-end gap-4">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.back()}
          className="border-border text-foreground hover:bg-muted"
        >
          Cancelar
        </Button>
        <Button
          type="submit"
          disabled={submitting || !selectedPatient || !selectedDentistId || !selectedDate || !selectedSlot}
          className="bg-primary hover:bg-primary/90 text-white font-semibold shadow-xs"
        >
          {submitting ? "Programando Cita..." : "Programar Cita"}
        </Button>
      </div>
      {/* Quick Patient Modal */}
      {showQuickPatientModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-border p-6 shadow-2xl w-full max-w-md space-y-4 animate-in fade-in zoom-in-95 duration-150 text-foreground">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#1E293B] flex items-center gap-2">
                👤 Registrar Paciente Rápido
              </h3>
              <button
                type="button"
                onClick={() => {
                  setShowQuickPatientModal(false)
                  setQuickPatientError(null)
                }}
                className="p-1 rounded-lg hover:bg-slate-100 text-[#64748B] hover:text-[#1E293B]"
              >
                ✕
              </button>
            </div>

            {quickPatientError && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs font-semibold rounded-lg">
                ⚠️ {quickPatientError}
              </div>
            )}

            <div className="space-y-3">
              <div className="space-y-1">
                <Label className="text-xs font-bold text-foreground">Nombre Completo *</Label>
                <Input
                  type="text"
                  placeholder="Ej: María Camila López"
                  value={quickPatientName}
                  onChange={(e) => setQuickPatientName(e.target.value)}
                  className="text-xs"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-bold text-[#1E293B]">Cédula / Documento *</Label>
                <Input
                  type="text"
                  placeholder="Ej: 1061700200"
                  value={quickPatientDoc}
                  onChange={(e) => setQuickPatientDoc(e.target.value)}
                  className="text-xs"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-bold text-[#1E293B]">Teléfono</Label>
                <Input
                  type="text"
                  placeholder="Ej: 3123456789"
                  value={quickPatientPhone}
                  onChange={(e) => setQuickPatientPhone(e.target.value)}
                  className="text-xs"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-bold text-[#1E293B]">Fecha de Nacimiento *</Label>
                <Input
                  type="date"
                  value={quickPatientBirth}
                  onChange={(e) => setQuickPatientBirth(e.target.value)}
                  className="text-xs"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowQuickPatientModal(false)}
                className="px-3.5 py-2 text-xs font-semibold border border-border hover:bg-slate-50 rounded-xl"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleCreateQuickPatient}
                disabled={creatingQuickPatient || !quickPatientName || !quickPatientDoc || !quickPatientBirth}
                className="px-4 py-2 text-xs font-bold bg-primary hover:bg-primary/90 text-white rounded-xl shadow-xs disabled:opacity-50 cursor-pointer"
              >
                {creatingQuickPatient ? "Creando..." : "Crear Paciente"}
              </button>
            </div>
          </div>
        </div>
      )}
    </form>
  )
}
