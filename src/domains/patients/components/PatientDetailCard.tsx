"use client"

import React from "react"
import Link from "next/link"
import { Button } from "@/shared/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card"
import { CalendarPlus, Printer, ShieldAlert, Pill, Activity } from "lucide-react"
import { printClinicalDocument } from "@/shared/lib/export"

interface Patient {
  id: string
  full_name: string
  document_id: string
  phone: string | null
  email: string | null
  birth_date: string
  address: string | null
  allergies: string | null
  diseases: string | null
  current_medications: string | null
  medical_observations: string | null
  created_at: string
  branches?: {
    id: string
    name: string
  } | null
}

interface PatientDetailCardProps {
  patient: Patient
}

export default function PatientDetailCard({ patient }: PatientDetailCardProps) {
  // Banderas de alertas críticas
  const hasAllergies = Boolean(patient.allergies && patient.allergies.trim().length > 0)
  const hasDiseases = Boolean(patient.diseases && patient.diseases.trim().length > 0)
  const hasMedications = Boolean(patient.current_medications && patient.current_medications.trim().length > 0)

  const calculateAge = (birthDateStr: string): string => {
    const birth = new Date(birthDateStr)
    if (isNaN(birth.getTime())) return ""
    const today = new Date()
    let age = today.getFullYear() - birth.getFullYear()
    const m = today.getMonth() - birth.getMonth()
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
      age--
    }
    return age >= 0 ? `${age} años` : ""
  }

  const ageLabel = calculateAge(patient.birth_date)

  const handlePrintClinicalSummary = () => {
    const summaryText = [
      `• Alergias conocidas: ${patient.allergies || "No reporta"}`,
      `• Enfermedades sistémicas / crónicas: ${patient.diseases || "No reporta"}`,
      `• Medicación actual: ${patient.current_medications || "No reporta"}`,
      "",
      "Observaciones médicas generales:",
      patient.medical_observations || "Sin observaciones adicionales.",
    ].join("\n")

    printClinicalDocument({
      docCategory: "historia",
      title: "Resumen de Historia Clínica",
      patientName: patient.full_name,
      patientDocument: patient.document_id,
      patientBirthDate: `${patient.birth_date}${ageLabel ? ` (${ageLabel})` : ""}`,
      patientPhone: patient.phone,
      branchName: patient.branches?.name,
      allergies: patient.allergies,
      bodyTitle: "Anamnesis y Antecedentes Médicos Registrados",
      bodyContent: summaryText,
    })
  }

  return (
    <div className="flex flex-col gap-6 max-w-4xl mx-auto w-full">
      {/* Banner Crítico Persistente de Alertas Médicas en Cabecera */}
      {(hasAllergies || hasDiseases || hasMedications) && (
        <div className="bg-red-50/90 border-2 border-red-200 rounded-2xl p-4 shadow-xs flex flex-col gap-2.5">
          <div className="flex items-center gap-2 text-red-800">
            <ShieldAlert className="w-5 h-5 text-red-600 shrink-0" />
            <span className="text-xs font-extrabold uppercase tracking-wider">
              Alerta Clínica de Seguridad del Paciente — Revisar antes de anestesiar o prescribir
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {hasAllergies && (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-red-600 text-white px-3 py-1 rounded-full shadow-2xs">
                <span>🚨 ALERGIAS: {patient.allergies}</span>
              </span>
            )}
            {hasDiseases && (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300 px-3 py-1 rounded-full">
                <Activity className="w-3.5 h-3.5 text-amber-700" />
                <span>PATOLOGÍAS: {patient.diseases}</span>
              </span>
            )}
            {hasMedications && (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-teal-100 text-teal-900 border border-teal-300 px-3 py-1 rounded-full">
                <Pill className="w-3.5 h-3.5 text-teal-700" />
                <span>MEDICACIÓN: {patient.current_medications}</span>
              </span>
            )}
          </div>
        </div>
      )}

      {/* Botones de Cabecera */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white border border-border px-6 py-4 rounded-xl shadow-sm">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h2 className="text-xl font-bold text-foreground">{patient.full_name}</h2>
            {ageLabel && (
              <span className="text-xs font-bold bg-teal-50 text-teal-700 border border-teal-200 px-2.5 py-0.5 rounded-full">
                {ageLabel}
              </span>
            )}
          </div>
          <p className="text-xs text-muted-foreground font-mono mt-0.5">
            Doc: {patient.document_id} · ID: {patient.id}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/patients">
            <Button variant="outline" className="border-border text-foreground hover:bg-muted text-xs">
              Atrás
            </Button>
          </Link>
          <Button
            type="button"
            variant="outline"
            onClick={handlePrintClinicalSummary}
            className="border-border text-foreground hover:bg-slate-50 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Imprimir Ficha PDF</span>
          </Button>
          <Link href={`/appointments/new?patientId=${patient.id}`}>
            <Button
              variant="outline"
              className="border-teal-200 bg-teal-50/70 text-teal-800 hover:bg-teal-100 text-xs font-bold flex items-center gap-1.5"
            >
              <CalendarPlus className="w-3.5 h-3.5" />
              <span>Agendar Cita</span>
            </Button>
          </Link>
          <Link href={`/patients/${patient.id}/edit`}>
            <Button className="bg-primary hover:bg-primary/90 text-white font-medium text-xs shadow-xs">
              Editar Ficha
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Ficha Personal e Identificación */}
        <Card className="bg-white border-border text-foreground md:col-span-1 shadow-sm">
          <CardHeader>
            <CardTitle className="text-foreground text-lg">Ficha de Identidad</CardTitle>
            <CardDescription className="text-muted-foreground">Datos personales registrados.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4 text-sm">
            <div className="flex flex-col gap-0.5 border-b border-border/60 pb-3">
              <span className="text-xs text-muted-foreground">Documento o Cédula:</span>
              <span className="font-mono text-foreground font-semibold">{patient.document_id}</span>
            </div>

            <div className="flex flex-col gap-0.5 border-b border-border/60 pb-3">
              <span className="text-xs text-muted-foreground">Sucursal:</span>
              <span className="text-foreground font-semibold">{patient.branches?.name || "No especificada"}</span>
            </div>
            
            <div className="flex flex-col gap-0.5 border-b border-border/60 pb-3">
              <span className="text-xs text-muted-foreground">Fecha de Nacimiento:</span>
              <span className="text-foreground font-semibold">{patient.birth_date}</span>
            </div>

            <div className="flex flex-col gap-0.5 border-b border-border/60 pb-3">
              <span className="text-xs text-muted-foreground">Teléfono:</span>
              <span className="text-foreground font-semibold">{patient.phone || "No registrado"}</span>
            </div>

            <div className="flex flex-col gap-0.5 border-b border-border/60 pb-3">
              <span className="text-xs text-muted-foreground">Email:</span>
              <span className="text-foreground font-semibold truncate">{patient.email || "No registrado"}</span>
            </div>

            <div className="flex flex-col gap-0.5 pb-1">
              <span className="text-xs text-muted-foreground">Dirección:</span>
              <span className="text-foreground font-semibold">{patient.address || "No registrada"}</span>
            </div>
          </CardContent>
        </Card>

        {/* Antecedentes Clínicos - Sección Destacada */}
        <div className="md:col-span-2 flex flex-col gap-6">
          {/* Bloque Alerta Roja si tiene alergias o enfermedades críticas */}
          {(hasAllergies || hasDiseases) && (
            <div className="bg-red-50 border border-red-200 text-red-750 p-4 rounded-xl flex items-start gap-3 shadow-xs">
              <span className="text-2xl">⚠️</span>
              <div>
                <h4 className="font-bold text-red-700 text-sm">ALERTAS MÉDICAS ACTIVAS</h4>
                <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                  Este paciente presenta antecedentes o alergias que requieren extrema precaución durante tratamientos invasivos o prescripción de medicamentos.
                </p>
              </div>
            </div>
          )}

          <Card className="bg-white border-border text-foreground flex-1 shadow-sm">
            <CardHeader>
              <CardTitle className="text-foreground text-lg">Información de Salud y Antecedentes</CardTitle>
              <CardDescription className="text-muted-foreground">Expediente de salud general del paciente.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-6">
              {/* Alergias */}
              <div className="flex flex-col gap-1.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-red-600">Alergias</h4>
                <div className={`p-3 rounded-lg text-sm border ${hasAllergies ? 'bg-red-50 border-red-200 text-red-700 font-semibold' : 'bg-muted/30 border-border text-muted-foreground'}`}>
                  {patient.allergies || "No reporta alergias conocidas."}
                </div>
              </div>

              {/* Enfermedades */}
              <div className="flex flex-col gap-1.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-amber-600">Enfermedades crónicas / sistémicas</h4>
                <div className={`p-3 rounded-lg text-sm border ${hasDiseases ? 'bg-amber-50 border-amber-200 text-amber-700 font-semibold' : 'bg-muted/30 border-border text-muted-foreground'}`}>
                  {patient.diseases || "No reporta enfermedades sistémicas."}
                </div>
              </div>

              {/* Medicación */}
              <div className="flex flex-col gap-1.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-teal-600">Medicamentos actuales</h4>
                <div className={`p-3 rounded-lg text-sm border ${hasMedications ? 'bg-teal-50 border-teal-200 text-teal-700 font-semibold' : 'bg-muted/30 border-border text-muted-foreground'}`}>
                  {patient.current_medications || "No toma ningún medicamento actualmente."}
                </div>
              </div>

              {/* Observaciones generales */}
              <div className="flex flex-col gap-1.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Observaciones y expedientes generales</h4>
                <div className="bg-muted/20 border border-border rounded-lg p-3 text-sm text-foreground min-h-[80px]">
                  {patient.medical_observations || "Sin observaciones adicionales."}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
