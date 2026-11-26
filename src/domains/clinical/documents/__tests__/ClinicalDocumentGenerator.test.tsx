import React from "react"
import { render, screen, fireEvent } from "@testing-library/react"
import { describe, it, expect, vi, beforeEach } from "vitest"
import "@testing-library/jest-dom/vitest"
import ClinicalDocumentGenerator from "../ClinicalDocumentGenerator"
import * as exportLib from "@/shared/lib/export"

describe("ClinicalDocumentGenerator Component (Prescriptions, Consents & Certificates)", () => {
  const mockPatient = {
    id: "pat-001",
    full_name: "Pedro Nel Ospina",
    document_id: "79456123",
    birth_date: "1985-03-15",
    phone: "3159998877",
    allergies: "Amoxicilina / Penicilinas",
    diseases: null,
    current_medications: null,
    branches: {
      id: "br-1",
      name: "Sucursal Timbio",
    },
  }

  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it("1. shows allergy warning banner and switches prescription templates in Receta tab", () => {
    const printSpy = vi.spyOn(exportLib, "printClinicalDocument").mockImplementation(() => {})

    render(<ClinicalDocumentGenerator patient={mockPatient} dentistName="Yorman Cerón" />)

    // Allergy warning visible
    expect(screen.getByText(/Precaución al prescribir:/i)).toBeInTheDocument()
    expect(screen.getByText("Amoxicilina / Penicilinas")).toBeInTheDocument()

    // Click Post-Exodoncia template
    fireEvent.click(screen.getByRole("button", { name: /\+ Cuidados Post-Exodoncia \/ Cirugía/i }))
    expect(screen.getByDisplayValue(/Clorhexidina 0\.12%/i)).toBeInTheDocument()

    // Click print button
    fireEvent.click(screen.getByRole("button", { name: /Imprimir \/ Guardar Fórmula PDF/i }))
    expect(printSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        docCategory: "receta",
        patientName: "Pedro Nel Ospina",
        dentistName: "Yorman Cerón",
      })
    )
  })

  it("2. switches to Consentimiento and Certificado / Incapacidad tabs and triggers print", () => {
    const printSpy = vi.spyOn(exportLib, "printClinicalDocument").mockImplementation(() => {})

    render(<ClinicalDocumentGenerator patient={mockPatient} dentistName="Yorman Cerón" />)

    // Switch to Consentimiento tab
    fireEvent.click(screen.getByRole("button", { name: /Consentimiento/i }))
    expect(
      screen.getByDisplayValue(/Exodoncia \/ Procedimiento Odontológico Clínico/i)
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: /Imprimir Consentimiento Firmable PDF/i }))
    expect(printSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        docCategory: "consentimiento",
        title: "Consentimiento Informado",
      })
    )

    // Switch to Certificado / Incapacidad tab
    fireEvent.click(screen.getByRole("button", { name: /Certificado \/ Incapacidad/i }))
    fireEvent.click(screen.getByRole("button", { name: /Imprimir Certificado PDF/i }))
    expect(printSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        docCategory: "certificado",
        title: "Certificado de Asistencia",
      })
    )
  })
})
