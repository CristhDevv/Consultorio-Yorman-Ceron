import React from "react"
import Link from "next/link"
import { getCurrentUserWithRole } from "@/shared/lib/supabase/auth"
import { getPatientById } from "@/domains/patients/actions"
import PatientDetailCard from "@/domains/patients/components/PatientDetailCard"
import { getOdontogramByPatient, createOdontogramRecord, deleteOdontogramRecord } from "@/domains/clinical/odontogram/actions"
import OdontogramChart, { type OdontogramRecord } from "@/domains/clinical/odontogram/components/OdontogramChart"
import {
  getPatientDocuments,
  uploadPatientDocument,
  getDocumentSignedUrl,
  deletePatientDocument,
  getDeletedPatientDocuments,
  restorePatientDocument,
} from "@/domains/patients/documents/actions"
import PatientDocuments from "@/domains/patients/documents/components/PatientDocuments"
import {
  getPatientImages,
  uploadPatientImage,
  deletePatientImage,
  getDeletedPatientImages,
  restorePatientImage,
} from "@/domains/imaging/actions"
import PatientImaging from "@/domains/imaging/components/PatientImaging"
import PaymentHistoryView from "@/domains/finance/components/PaymentHistoryView"
import ClinicalDocumentGenerator from "@/domains/clinical/documents/ClinicalDocumentGenerator"
import PatientClinicalWorkspace from "@/domains/patients/components/PatientClinicalWorkspace"
import { getAppointmentById } from "@/domains/appointments/actions"

export const metadata = {
  title: "Detalle del Paciente - Consultorio Odontológico",
  description: "Ficha médica y expediente clínico de salud.",
}

interface PageProps {
  params: Promise<{ id: string }>
  searchParams: Promise<{ appointmentId?: string }>
}

export default async function PatientDetailPage({ params, searchParams }: PageProps) {
  const { id } = await params
  const { appointmentId } = await searchParams

  // — Datos del paciente ────────────────────────────────────────────────────
  const patient = await getPatientById(id)

  if (!patient) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4 max-w-md mx-auto">
        <div className="bg-white border border-border text-foreground text-center p-8 rounded-2xl shadow-sm w-full">
          <h2 className="text-xl font-bold text-foreground mb-2">Paciente No Encontrado</h2>
          <p className="text-sm text-muted-foreground mb-6">
            El expediente del paciente que buscas no existe o ha sido eliminado del sistema.
          </p>
          <Link href="/patients">
            <button className="bg-primary hover:bg-primary/90 text-white font-semibold px-4 py-2.5 rounded-lg text-sm w-full transition-colors">
              Volver al Directorio de Pacientes
            </button>
          </Link>
        </div>
      </div>
    )
  }

  // — Fetch paralelo: odontograma, rol, documentos, imágenes y cita activa ─
  // Todas estas queries son independientes entre sí → Promise.all
  const [
    odontogramResult,
    { role, profile },
    documentsResult,
    imagesResult,
    activeAppointmentRaw,
  ] = await Promise.all([
    getOdontogramByPatient(id),
    getCurrentUserWithRole(),
    getPatientDocuments(id),
    getPatientImages(id),
    appointmentId ? getAppointmentById(appointmentId) : Promise.resolve(null),
  ])

  const activeAppointment =
    activeAppointmentRaw && activeAppointmentRaw.patient_id === id
      ? {
          id: activeAppointmentRaw.id,
          starts_at: activeAppointmentRaw.starts_at,
          duration_minutes: activeAppointmentRaw.duration_minutes,
          status: activeAppointmentRaw.status,
          reason: activeAppointmentRaw.reason,
          amount: activeAppointmentRaw.amount,
        }
      : null

  const records: OdontogramRecord[] = odontogramResult.success && odontogramResult.data
    ? (odontogramResult.data as OdontogramRecord[])
    : []

  const canDelete = role === "administrador"

  const initialDocuments = documentsResult.success ? documentsResult.data : []
  const initialImages = imagesResult.success ? imagesResult.data : []

  // — Server Action wrappers inline ─────────────────────────────────────────
  async function handleUpload(formData: FormData) {
    "use server"
    return uploadPatientDocument(formData)
  }

  async function handleGetSignedUrl(filePath: string) {
    "use server"
    return getDocumentSignedUrl(filePath)
  }

  async function handleDelete(documentId: string) {
    "use server"
    return deletePatientDocument(documentId, id)
  }

  async function handleGetDeletedDocuments() {
    "use server"
    return getDeletedPatientDocuments(id)
  }

  async function handleRestore(documentId: string) {
    "use server"
    return restorePatientDocument(documentId, id)
  }

  async function handleUploadImage(formData: FormData) {
    "use server"
    return uploadPatientImage(formData)
  }

  async function handleDeleteImage(imageId: string) {
    "use server"
    return deletePatientImage(imageId, id)
  }

  async function handleGetDeletedImages() {
    "use server"
    return getDeletedPatientImages(id)
  }

  async function handleRestoreImage(imageId: string) {
    "use server"
    return restorePatientImage(imageId, id)
  }

  // — Server Action wrapper para el odontograma (sin cambios) ───────────────
  async function handleOdontogramSubmit(data: {
    tooth_number: number
    tooth_face: string | null
    status: string
    notes?: string
  }): Promise<{ success: boolean; error?: string }> {
    "use server"
    const result = await createOdontogramRecord({
      patient_id: id,
      tooth_number: data.tooth_number,
      tooth_face: data.tooth_face,
      status: data.status,
      notes: data.notes ?? null,
    })
    if (result.success) {
      return { success: true }
    }
    return { success: false, error: result.error }
  }

  async function handleDeleteOdontogramRecord(recordId: string) {
    "use server"
    return deleteOdontogramRecord(recordId, id)
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground">Expediente Médico</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Historial y ficha clínica detallada de salud.
        </p>
      </div>

      <PatientDetailCard patient={patient} />

      <PatientClinicalWorkspace
        patientId={id}
        isAdmin={canDelete}
        activeAppointment={activeAppointment}
        odontogramNode={
          <OdontogramChart
            records={records}
            onSelectionSubmit={handleOdontogramSubmit}
            onDeleteRecord={handleDeleteOdontogramRecord}
          />
        }
        imagingNode={
          <PatientImaging
            patientId={id}
            initialImages={initialImages}
            canDelete={canDelete}
            onUpload={handleUploadImage}
            onDelete={handleDeleteImage}
            onGetDeletedImages={handleGetDeletedImages}
            onRestore={handleRestoreImage}
          />
        }
        documentsGeneratorNode={
          <ClinicalDocumentGenerator
            patient={patient}
            dentistName={profile?.full_name}
          />
        }
        documentsNode={
          <PatientDocuments
            patientId={id}
            initialDocuments={initialDocuments}
            canDelete={canDelete}
            onUpload={handleUpload}
            onGetSignedUrl={handleGetSignedUrl}
            onDelete={handleDelete}
            onGetDeletedDocuments={handleGetDeletedDocuments}
            onRestore={handleRestore}
          />
        }
        financeNode={
          <PaymentHistoryView
            patientId={id}
            patientName={patient.full_name}
          />
        }
      />
    </div>
  )
}
