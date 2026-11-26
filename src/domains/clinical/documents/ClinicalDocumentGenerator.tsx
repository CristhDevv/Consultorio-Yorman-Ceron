"use client"

import React, { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card"
import { Button } from "@/shared/components/ui/button"
import { FileCheck2, Pill, FileText, Printer, AlertTriangle } from "lucide-react"
import { printClinicalDocument } from "@/shared/lib/export"

interface ClinicalDocumentGeneratorProps {
  patient: {
    id: string
    full_name: string
    document_id: string
    birth_date: string
    phone: string | null
    allergies: string | null
    diseases: string | null
    current_medications: string | null
    branches?: {
      id: string
      name: string
    } | null
  }
  dentistName?: string | null
}

type DocTab = "receta" | "consentimiento" | "certificado"

const PRESCRIPTION_PRESETS = [
  {
    label: "Analgésico / Antiinflamatorio",
    content:
      "1. Ibuprofeno 400 mg (Tabletas) — #12 (doce)\n   Tomar 1 tableta vía oral cada 8 horas por 4 días con las comidas.\n\n2. Acetaminofén 500 mg (Tabletas) — #15 (quince)\n   Tomar 1 tableta vía oral cada 8 horas en caso de dolor moderado.",
    recommendations:
      "No automedicarse ni exceder la dosis indicada. Suspender y consultar inmediatamente si presenta reacción alérgica o molestia gástrica.",
  },
  {
    label: "Esquema Antibiótico Estándar",
    content:
      "1. Amoxicilina 500 mg (Cápsulas) — #21 (veintiuno)\n   Tomar 1 cápsula vía oral cada 8 horas durante 7 días completos.\n\n2. Naproxeno 250 mg (Tabletas) — #10 (diez)\n   Tomar 1 tableta vía oral cada 12 horas por 5 días.",
    recommendations:
      "VERIFICAR QUE EL PACIENTE NO SEA ALÉRGICO A PENICILINAS. Completar los 7 días de esquema antibiótico sin interrumpir.",
  },
  {
    label: "Cuidados Post-Exodoncia / Cirugía",
    content:
      "1. Meloxicam 15 mg (Tabletas) — #5 (cinco)\n   Tomar 1 tableta vía oral cada 24 horas por 5 días.\n\n2. Clorhexidina 0.12% Enjuague Bucal — 1 Frasco\n   Realizar enjuagues suaves por 30 segundos cada 12 horas a partir de las 24 horas posteriores al procedimiento.",
    recommendations:
      "Mantener gasa mordida por 30 minutos. Aplicar frío local intermitente las primeras 24 horas. Dieta blanda y fría. No escupir, no usar pitillo, no fumar ni realizar esfuerzo físico por 72 horas.",
  },
]

export default function ClinicalDocumentGenerator({
  patient,
  dentistName,
}: ClinicalDocumentGeneratorProps) {
  const [activeTab, setActiveTab] = useState<DocTab>("receta")

  // Receta state
  const [rxContent, setRxContent] = useState(PRESCRIPTION_PRESETS[0].content)
  const [rxRecommendations, setRxRecommendations] = useState(PRESCRIPTION_PRESETS[0].recommendations)

  // Consentimiento state
  const [procedureName, setProcedureName] = useState("Exodoncia / Procedimiento Odontológico Clínico")
  const [consentRisks, setConsentRisks] = useState(
    "Declaro que he sido informado(a) de manera clara, comprensible y oportuna sobre la naturaleza y propósito del procedimiento odontológico indicado, así como sus alternativas, beneficios esperados, cuidados post-operatorios y riesgos inherentes (tales como inflamación, dolor transitorio, sangrado, infección o sensibilidad).\n\nHago constar que he reportado verazmente mis antecedentes médicos, enfermedades actuales y alergias, y autorizo de manera libre y voluntaria al profesional tratante del Consultorio Odontológico Dr. Yorman Cerón para realizar dicha intervención."
  )

  // Certificado state
  const [certType, setCertType] = useState<"asistencia" | "incapacidad">("asistencia")
  const [certDays, setCertDays] = useState("1")
  const [certDetail, setCertDetail] = useState(
    "Se certifica que el(la) paciente asistió a consulta y tratamiento odontológico en nuestras instalaciones en la fecha de emisión del presente documento."
  )

  const hasAllergies = Boolean(patient.allergies && patient.allergies.trim().length > 0)

  const handlePrint = () => {
    if (activeTab === "receta") {
      printClinicalDocument({
        docCategory: "receta",
        title: "Fórmula Médica Odontológica",
        patientName: patient.full_name,
        patientDocument: patient.document_id,
        patientBirthDate: patient.birth_date,
        patientPhone: patient.phone,
        branchName: patient.branches?.name,
        dentistName,
        allergies: patient.allergies,
        bodyTitle: "Prescripción Farmacológica (Rp/)",
        bodyContent: rxContent,
        recommendations: rxRecommendations,
      })
    } else if (activeTab === "consentimiento") {
      printClinicalDocument({
        docCategory: "consentimiento",
        title: "Consentimiento Informado",
        patientName: patient.full_name,
        patientDocument: patient.document_id,
        patientBirthDate: patient.birth_date,
        patientPhone: patient.phone,
        branchName: patient.branches?.name,
        dentistName,
        allergies: patient.allergies,
        bodyTitle: `Consentimiento Informado para: ${procedureName}`,
        bodyContent: consentRisks,
      })
    } else {
      const isIncapacidad = certType === "incapacidad"
      printClinicalDocument({
        docCategory: "certificado",
        title: isIncapacidad ? "Incapacidad Odontológica" : "Certificado de Asistencia",
        patientName: patient.full_name,
        patientDocument: patient.document_id,
        patientBirthDate: patient.birth_date,
        patientPhone: patient.phone,
        branchName: patient.branches?.name,
        dentistName,
        allergies: patient.allergies,
        bodyTitle: isIncapacidad
          ? `Incapacidad Médica Odontológica (${certDays} día(s))`
          : "Certificado Oficial de Asistencia a Consulta",
        bodyContent: certDetail,
      })
    }
  }

  return (
    <Card className="bg-white border-border text-foreground shadow-sm">
      <CardHeader className="border-b border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <CardTitle className="text-foreground text-lg font-bold flex items-center gap-2">
            <FileCheck2 className="w-5 h-5 text-primary" />
            <span>Generador de Documentos Clínicos (PDF)</span>
          </CardTitle>
          <CardDescription className="text-muted-foreground">
            Emite fórmulas médicas, consentimientos informados firmables y certificados con membrete oficial.
          </CardDescription>
        </div>

        <div className="inline-flex rounded-xl border border-border bg-slate-50 p-1 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab("receta")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === "receta"
                ? "bg-white text-primary shadow-2xs"
                : "text-[#64748B] hover:text-[#1E293B]"
            }`}
          >
            <Pill className="w-3.5 h-3.5" />
            <span>Receta / Fórmula</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("consentimiento")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === "consentimiento"
                ? "bg-white text-primary shadow-2xs"
                : "text-[#64748B] hover:text-[#1E293B]"
            }`}
          >
            <FileCheck2 className="w-3.5 h-3.5" />
            <span>Consentimiento</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("certificado")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === "certificado"
                ? "bg-white text-primary shadow-2xs"
                : "text-[#64748B] hover:text-[#1E293B]"
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Certificado / Incapacidad</span>
          </button>
        </div>
      </CardHeader>

      <CardContent className="pt-5 space-y-4">
        {hasAllergies && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2.5">
            <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
            <span>
              <strong>Precaución al prescribir:</strong> Este paciente registra alergias a:{" "}
              <strong className="underline">{patient.allergies}</strong>.
            </span>
          </div>
        )}

        {activeTab === "receta" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-[#64748B] uppercase tracking-wider">
                Plantillas rápidas:
              </span>
              {PRESCRIPTION_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setRxContent(preset.content)
                    setRxRecommendations(preset.recommendations)
                  }}
                  className="text-xs font-semibold px-3 py-1 rounded-lg bg-teal-50 text-teal-800 hover:bg-teal-100 border border-teal-200 transition-colors cursor-pointer"
                >
                  + {preset.label}
                </button>
              ))}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#475569] uppercase tracking-wider block">
                Medicamentos, concentración, cantidad y posología (Rp/)
              </label>
              <textarea
                rows={5}
                value={rxContent}
                onChange={(e) => setRxContent(e.target.value)}
                className="w-full border border-border rounded-xl p-3 text-xs font-mono text-foreground bg-slate-50/50 focus:bg-white focus:outline-none focus:border-primary"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#475569] uppercase tracking-wider block">
                Indicaciones y signos de alarma post-consulta
              </label>
              <textarea
                rows={3}
                value={rxRecommendations}
                onChange={(e) => setRxRecommendations(e.target.value)}
                className="w-full border border-border rounded-xl p-3 text-xs text-foreground bg-slate-50/50 focus:bg-white focus:outline-none focus:border-primary"
              />
            </div>
          </div>
        )}

        {activeTab === "consentimiento" && (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#475569] uppercase tracking-wider block">
                Procedimiento Odontológico a Realizar
              </label>
              <input
                type="text"
                value={procedureName}
                onChange={(e) => setProcedureName(e.target.value)}
                className="w-full border border-border rounded-xl px-3 py-2 text-xs font-semibold text-foreground bg-slate-50/50 focus:bg-white focus:outline-none focus:border-primary"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#475569] uppercase tracking-wider block">
                Declaración de Consentimiento, Riesgos y Autorización
              </label>
              <textarea
                rows={6}
                value={consentRisks}
                onChange={(e) => setConsentRisks(e.target.value)}
                className="w-full border border-border rounded-xl p-3 text-xs text-foreground bg-slate-50/50 focus:bg-white focus:outline-none focus:border-primary"
              />
            </div>
          </div>
        )}

        {activeTab === "certificado" && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#475569] uppercase tracking-wider block">
                  Tipo de Documento
                </label>
                <select
                  value={certType}
                  onChange={(e) => {
                    const val = e.target.value as "asistencia" | "incapacidad"
                    setCertType(val)
                    if (val === "incapacidad") {
                      setCertDetail(
                        "Por medio de la presente se otorga incapacidad médica odontológica al paciente tras intervención clínica realizada hoy, requiriendo reposo físico para su adecuada recuperación."
                      )
                    } else {
                      setCertDetail(
                        "Se certifica que el(la) paciente asistió a consulta y tratamiento odontológico en nuestras instalaciones en la fecha de emisión del presente documento."
                      )
                    }
                  }}
                  className="w-full border border-border rounded-xl px-3 py-2 text-xs font-semibold text-foreground bg-slate-50/50 focus:bg-white focus:outline-none focus:border-primary cursor-pointer"
                >
                  <option value="asistencia">Certificado de Asistencia</option>
                  <option value="incapacidad">Incapacidad Médica Odontológica</option>
                </select>
              </div>

              {certType === "incapacidad" && (
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[#475569] uppercase tracking-wider block">
                    Días de Incapacidad
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={30}
                    value={certDays}
                    onChange={(e) => setCertDays(e.target.value)}
                    className="w-full border border-border rounded-xl px-3 py-2 text-xs font-semibold text-foreground bg-slate-50/50 focus:bg-white focus:outline-none focus:border-primary"
                  />
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#475569] uppercase tracking-wider block">
                Concepto y Justificación Clínica
              </label>
              <textarea
                rows={4}
                value={certDetail}
                onChange={(e) => setCertDetail(e.target.value)}
                className="w-full border border-border rounded-xl p-3 text-xs text-foreground bg-slate-50/50 focus:bg-white focus:outline-none focus:border-primary"
              />
            </div>
          </div>
        )}

        <div className="pt-2 flex justify-end">
          <Button
            type="button"
            onClick={handlePrint}
            className="bg-primary hover:bg-primary/90 text-white font-bold text-xs rounded-xl flex items-center gap-2 shadow-xs cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>
              {activeTab === "receta"
                ? "Imprimir / Guardar Fórmula PDF"
                : activeTab === "consentimiento"
                  ? "Imprimir Consentimiento Firmable PDF"
                  : "Imprimir Certificado PDF"}
            </span>
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
