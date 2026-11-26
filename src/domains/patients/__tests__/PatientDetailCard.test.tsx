import React from "react"
import { render, screen } from "@testing-library/react"
import { describe, it, expect } from "vitest"
import "@testing-library/jest-dom/vitest"
import PatientDetailCard from "../components/PatientDetailCard"

describe("PatientDetailCard Component (Medical Alerts, Age & Actions)", () => {
  const basePatient = {
    id: "pat-123",
    full_name: "Ana Sofía Valencia",
    document_id: "1053800900",
    phone: "3105556677",
    email: "ana@example.com",
    birth_date: "1992-05-10",
    address: "Calle 5 # 10-20",
    allergies: "Penicilina y Látex",
    diseases: "Hipertensión arterial controlada",
    current_medications: "Losartán 50mg cada 24h",
    medical_observations: "Paciente con reflejo nauseoso alto.",
    created_at: "2026-08-01T10:00:00Z",
    branches: {
      id: "br-1",
      name: "Sucursal Timbio",
    },
  }

  it("1. renders patient identity, calculated age badge, and critical medical alerts header banner", () => {
    render(<PatientDetailCard patient={basePatient} />)

    expect(screen.getByText("Ana Sofía Valencia")).toBeInTheDocument()
    expect(screen.getByText(/años/i)).toBeInTheDocument()
    expect(screen.getByText(/Alerta Clínica de Seguridad del Paciente/i)).toBeInTheDocument()
    expect(screen.getByText(/🚨 ALERGIAS: Penicilina y Látex/i)).toBeInTheDocument()
    expect(screen.getByText(/PATOLOGÍAS: Hipertensión arterial controlada/i)).toBeInTheDocument()
    expect(screen.getByText(/MEDICACIÓN: Losartán 50mg cada 24h/i)).toBeInTheDocument()

    // Action buttons in header
    expect(screen.getByRole("button", { name: /Imprimir Ficha PDF/i })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /Agendar Cita/i })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /Editar Ficha/i })).toBeInTheDocument()
  })

  it("2. hides critical medical alert banner when patient has no allergies, diseases, or medications", () => {
    render(
      <PatientDetailCard
        patient={{
          ...basePatient,
          allergies: null,
          diseases: null,
          current_medications: null,
        }}
      />
    )

    expect(screen.queryByText(/Alerta Clínica de Seguridad del Paciente/i)).not.toBeInTheDocument()
    expect(screen.getByText("No reporta alergias conocidas.")).toBeInTheDocument()
    expect(screen.getByText("No reporta enfermedades sistémicas.")).toBeInTheDocument()
    expect(screen.getByText("No toma ningún medicamento actualmente.")).toBeInTheDocument()
  })
})
