import React from "react"
import { getCurrentUserWithRole } from "@/shared/lib/supabase/auth"
import { redirect } from "next/navigation"
import { getAllDeletedDocuments, restorePatientDocument } from "@/domains/patients/documents/actions"
import { getAllDeletedImages, restorePatientImage } from "@/domains/imaging/actions"
import TrashDashboard from "@/domains/patients/documents/components/TrashDashboard"

export const metadata = {
  title: "Papelera Global - Consultorio Odontológico",
  description: "Auditoría general y recuperación de documentos e imágenes clínicas.",
}

export default async function TrashPage() {
  const { user, profile, role } = await getCurrentUserWithRole()

  if (!user || !profile) {
    redirect("/login")
  }

  if (role !== "administrador") {
    redirect("/")
  }

  // — Cargar documentos e imágenes eliminados en paralelo ────────────────────
  const [trashResult, imagesTrashResult] = await Promise.all([
    getAllDeletedDocuments(),
    getAllDeletedImages(),
  ])
  const initialDocuments = trashResult.success ? trashResult.data : []
  const initialImages = imagesTrashResult.success ? imagesTrashResult.data : []

  // — Wrappers para las acciones de restauración del servidor ────────────────
  async function handleRestore(documentId: string, patientId: string) {
    "use server"
    return restorePatientDocument(documentId, patientId)
  }

  async function handleRestoreImage(imageId: string, patientId: string) {
    "use server"
    return restorePatientImage(imageId, patientId)
  }

  return (
    <TrashDashboard
      initialDocuments={initialDocuments}
      onRestore={handleRestore}
      initialImages={initialImages}
      onRestoreImage={handleRestoreImage}
    />
  )
}
