"use client"

import React, { useState } from "react"
import { useRouter } from "next/navigation"
import { PatientInput } from "../actions"
import { Button } from "@/shared/components/ui/button"
import { Alert, AlertDescription, AlertTitle } from "@/shared/components/ui/alert"
import { BranchInfo } from "@/domains/branches/constants"
import {
  User,
  CreditCard,
  Calendar,
  Phone,
  Mail,
  MapPin,
  Building2,
  ShieldAlert,
  Activity,
  Pill,
  FileText,
  Save,
  ArrowLeft,
  Stethoscope,
  CheckCircle,
  Loader2,
  AlertCircle,
} from "lucide-react"

interface PatientFormProps {
  initialData?: PatientInput & { id: string }
  onSubmit: (data: PatientInput) => Promise<{ success: boolean; error?: string }>
  allowedBranches?: BranchInfo[]
  defaultBranchId?: string | null
}

export default function PatientForm({
  initialData,
  onSubmit,
  allowedBranches,
  defaultBranchId,
}: PatientFormProps) {
  const router = useRouter()
  
  const [fullName, setFullName] = useState(initialData?.full_name || "")
  const [documentId, setDocumentId] = useState(initialData?.document_id || "")
  const [phone, setPhone] = useState(initialData?.phone || "")
  const [email, setEmail] = useState(initialData?.email || "")
  const [birthDate, setBirthDate] = useState(initialData?.birth_date || "")
  const [address, setAddress] = useState(initialData?.address || "")
  
  // Clínicos
  const [allergies, setAllergies] = useState(initialData?.allergies || "")
  const [diseases, setDiseases] = useState(initialData?.diseases || "")
  const [currentMedications, setCurrentMedications] = useState(initialData?.current_medications || "")
  const [medicalObservations, setMedicalObservations] = useState(initialData?.medical_observations || "")
  
  // Sucursal
  const [branchId, setBranchId] = useState<string>(initialData?.branch_id || defaultBranchId || "")

  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setErrorMsg(null)

    const result = await onSubmit({
      full_name: fullName,
      document_id: documentId,
      phone,
      email,
      birth_date: birthDate,
      address,
      allergies,
      diseases,
      current_medications: currentMedications,
      medical_observations: medicalObservations,
      branch_id: branchId,
    })

    if (result.success) {
      router.push("/patients")
      router.refresh()
    } else {
      setErrorMsg(result.error || "Ocurrió un error al procesar la información del expediente.")
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6 max-w-5xl mx-auto pb-12">
      {/* Banner de error */}
      {errorMsg && (
        <Alert variant="destructive" className="bg-red-50 border border-red-200 text-red-800 rounded-2xl p-4 shadow-sm">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
          <div>
            <AlertTitle className="font-bold text-sm">Error de Registro</AlertTitle>
            <AlertDescription className="text-xs text-red-700 mt-0.5">{errorMsg}</AlertDescription>
          </div>
        </Alert>
      )}

      {/* Grid de 2 Columnas Médicas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Bloque 1: Información Personal y Filiación */}
        <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-7 shadow-xs relative overflow-hidden flex flex-col justify-between border-t-4 border-t-teal-500">
          <div className="space-y-6">
            
            {/* Header del bloque */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-teal-50 text-teal-600 border border-teal-100 flex items-center justify-center shrink-0">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-[#1E293B] tracking-tight">
                    Filiación del Paciente
                  </h2>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    Datos personales y vías de contacto del expediente.
                  </p>
                </div>
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-teal-50 text-teal-700 border border-teal-200">
                Paso 1
              </span>
            </div>

            {/* Inputs de Filiación */}
            <div className="space-y-4">
              
              {/* Nombre Completo */}
              <div className="space-y-1.5">
                <label htmlFor="fullName" className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                  <span>Nombre Completo</span>
                  <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="fullName"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Ej: Juan Pérez Morales"
                    className="w-full bg-slate-50/50 border border-slate-200 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-[#1E293B] placeholder:text-slate-400/80 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all font-medium"
                    disabled={loading}
                  />
                </div>
              </div>

              {/* Cédula o Documento */}
              <div className="space-y-1.5">
                <label htmlFor="documentId" className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                  <span>Cédula o Documento</span>
                  <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <CreditCard className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="documentId"
                    type="text"
                    required
                    value={documentId}
                    onChange={(e) => setDocumentId(e.target.value)}
                    placeholder="Ej: 1723456789"
                    className="w-full bg-slate-50/50 border border-slate-200 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-[#1E293B] placeholder:text-slate-400/80 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all font-medium font-mono"
                    disabled={loading}
                  />
                </div>
              </div>

              {/* Fecha de Nacimiento */}
              <div className="space-y-1.5">
                <label htmlFor="birthDate" className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                  <span>Fecha de Nacimiento</span>
                  <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="birthDate"
                    type="date"
                    required
                    value={birthDate}
                    onChange={(e) => setBirthDate(e.target.value)}
                    className="w-full bg-slate-50/50 border border-slate-200 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all font-medium"
                    disabled={loading}
                  />
                </div>
              </div>

              {/* Grid 2 Columnas: Teléfono y Correo */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="phone" className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    Teléfono Movil
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="0998765432"
                      className="w-full bg-slate-50/50 border border-slate-200 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-[#1E293B] placeholder:text-slate-400/80 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all font-medium"
                      disabled={loading}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="email" className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    Correo Electrónico
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="paciente@correo.com"
                      className="w-full bg-slate-50/50 border border-slate-200 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-[#1E293B] placeholder:text-slate-400/80 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all font-medium"
                      disabled={loading}
                    />
                  </div>
                </div>
              </div>

              {/* Dirección */}
              <div className="space-y-1.5">
                <label htmlFor="address" className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Dirección Domiciliaria
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="address"
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Av. Principal #123 y Secundaria"
                    className="w-full bg-slate-50/50 border border-slate-200 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-[#1E293B] placeholder:text-slate-400/80 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all font-medium"
                    disabled={loading}
                  />
                </div>
              </div>

              {/* Selector de Sucursal */}
              {allowedBranches && allowedBranches.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  <label htmlFor="branchId" className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-teal-600" />
                    <span>Sucursal Asignada</span>
                  </label>
                  <select
                    id="branchId"
                    value={branchId}
                    onChange={(e) => setBranchId(e.target.value)}
                    className="w-full bg-slate-50/50 border border-slate-200 text-[#1E293B] rounded-xl px-3.5 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all cursor-pointer font-semibold"
                    disabled={loading}
                  >
                    <option value="">Todas o Principal</option>
                    {allowedBranches.map((branch) => (
                      <option key={branch.id} value={branch.id}>
                        🏢 {branch.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

            </div>
          </div>
        </div>

        {/* Bloque 2: Antecedentes Clínicos y Salud */}
        <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-7 shadow-xs relative overflow-hidden flex flex-col justify-between border-t-4 border-t-red-500">
          <div className="space-y-6">
            
            {/* Header del bloque */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-red-50 text-red-600 border border-red-100 flex items-center justify-center shrink-0">
                  <Stethoscope className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-[#1E293B] tracking-tight">
                    Historial Clínico
                  </h2>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    Antecedentes de salud y alertas previas al procedimiento.
                  </p>
                </div>
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-red-50 text-red-700 border border-red-200">
                Paso 2
              </span>
            </div>

            {/* Campos Médicos Especializados */}
            <div className="space-y-4">
              
              {/* Alergias Conocidas (Destacado Rojo) */}
              <div className="space-y-1.5 p-3.5 bg-red-50/40 border border-red-200/70 rounded-2xl">
                <label htmlFor="allergies" className="text-xs font-extrabold uppercase tracking-wider text-red-800 flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4 text-red-600" />
                  <span>Alergias Conocidas (Advertencia Crítica)</span>
                </label>
                <textarea
                  id="allergies"
                  value={allergies}
                  onChange={(e) => setAllergies(e.target.value)}
                  placeholder="Ej: Penicilina, anestesia, látex, AINEs. (Dejar en blanco si no reporta)."
                  rows={2}
                  className="w-full bg-white border border-red-200 text-[#1E293B] rounded-xl p-3 text-xs outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all placeholder:text-red-300 font-medium"
                  disabled={loading}
                />
              </div>

              {/* Enfermedades Crónicas (Destacado Ámbar) */}
              <div className="space-y-1.5 p-3.5 bg-amber-50/40 border border-amber-200/70 rounded-2xl">
                <label htmlFor="diseases" className="text-xs font-extrabold uppercase tracking-wider text-amber-850 flex items-center gap-1.5">
                  <Activity className="w-4 h-4 text-amber-600" />
                  <span>Enfermedades Crónicas / Sistémicas</span>
                </label>
                <textarea
                  id="diseases"
                  value={diseases}
                  onChange={(e) => setDiseases(e.target.value)}
                  placeholder="Ej: Hipertensión arterial, Diabetes tipo 2, Hemofilia, Cardiopatías..."
                  rows={2}
                  className="w-full bg-white border border-amber-200 text-[#1E293B] rounded-xl p-3 text-xs outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all placeholder:text-amber-300 font-medium"
                  disabled={loading}
                />
              </div>

              {/* Medicamentos Actuales (Destacado Teal) */}
              <div className="space-y-1.5 p-3.5 bg-teal-50/30 border border-teal-200/60 rounded-2xl">
                <label htmlFor="currentMedications" className="text-xs font-extrabold uppercase tracking-wider text-teal-850 flex items-center gap-1.5">
                  <Pill className="w-4 h-4 text-teal-600" />
                  <span>Medicamentos en Uso Actual</span>
                </label>
                <textarea
                  id="currentMedications"
                  value={currentMedications}
                  onChange={(e) => setCurrentMedications(e.target.value)}
                  placeholder="Medicamentos que toma actualmente indicando dosis o frecuencia..."
                  rows={2}
                  className="w-full bg-white border border-teal-200 text-[#1E293B] rounded-xl p-3 text-xs outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all placeholder:text-teal-300 font-medium"
                  disabled={loading}
                />
              </div>

              {/* Observaciones Médicas */}
              <div className="space-y-1.5">
                <label htmlFor="medicalObservations" className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-slate-400" />
                  <span>Observaciones Generales de Ficha</span>
                </label>
                <textarea
                  id="medicalObservations"
                  value={medicalObservations}
                  onChange={(e) => setMedicalObservations(e.target.value)}
                  placeholder="Cualquier indicación adicional relevante para la atención clínica..."
                  rows={2}
                  className="w-full bg-slate-50/50 border border-slate-200 text-[#1E293B] rounded-xl p-3 text-xs outline-none focus:bg-white focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all placeholder:text-slate-400/80 font-medium"
                  disabled={loading}
                />
              </div>

            </div>
          </div>
        </div>

      </div>

      {/* Control Bar Inferior */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-xs flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => router.back()}
          disabled={loading}
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-4 py-2.5 rounded-xl transition-all disabled:opacity-50 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Cancelar</span>
        </button>

        <Button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 bg-primary hover:bg-primary/95 text-white font-extrabold text-xs px-6 py-2.5 rounded-xl transition-all shadow-md hover:scale-102 cursor-pointer"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Guardando Expediente...</span>
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              <span>{initialData ? "Actualizar Ficha" : "Guardar Expediente Clínico"}</span>
            </>
          )}
        </Button>
      </div>
    </form>
  )
}
