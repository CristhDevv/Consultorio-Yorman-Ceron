import React from "react"
import { render, screen, fireEvent } from "@testing-library/react"
import { describe, it, expect } from "vitest"
import "@testing-library/jest-dom/vitest"
import AppointmentsTable from "../components/AppointmentsTable"

describe("AppointmentsTable Component (List, Calendar, Filters & WhatsApp)", () => {
  const todayIso = new Date().toISOString().slice(0, 10)
  const mockAppointments = [
    {
      id: "appt-1",
      starts_at: `${todayIso}T14:00:00.000Z`,
      duration_minutes: 45,
      status: "confirmada",
      reason: "Limpieza ultrasónica",
      notes: "Paciente con sensibilidad",
      dentist_id: "dent-1",
      patients: {
        id: "pat-1",
        full_name: "Carlos Mendoza",
        document_id: "10203040",
        phone: "3001234567",
      },
      profiles: {
        id: "dent-1",
        full_name: "Gabriel Mosquera",
      },
      branches: {
        id: "br-1",
        name: "Sucursal Timbio",
      },
    },
    {
      id: "appt-2",
      starts_at: `${todayIso}T16:30:00.000Z`,
      duration_minutes: 30,
      status: "programada",
      reason: "Control ortodoncia",
      notes: null,
      dentist_id: "dent-2",
      patients: {
        id: "pat-2",
        full_name: "Laura Restrepo",
        document_id: "99887766",
        phone: null,
      },
      profiles: {
        id: "dent-2",
        full_name: "Yorman Cerón",
      },
      branches: {
        id: "br-2",
        name: "Sucursal La Fonda",
      },
    },
  ]

  it("1. renders list view with appointments, status counts, and WhatsApp reminder link", () => {
    render(<AppointmentsTable initialAppointments={mockAppointments} />)

    expect(screen.getByText("Carlos Mendoza")).toBeInTheDocument()
    expect(screen.getByText("Laura Restrepo")).toBeInTheDocument()
    expect(screen.getByText("Limpieza ultrasónica")).toBeInTheDocument()
    expect(screen.getByText("Control ortodoncia")).toBeInTheDocument()

    // WhatsApp button rendered for patient with valid phone
    const waLink = screen.getByTitle("Recordatorio por WhatsApp")
    expect(waLink).toHaveAttribute("href", expect.stringContaining("https://wa.me/573001234567"))
  })

  it("2. filters appointments by search query, status pill, and dentist selector", () => {
    render(<AppointmentsTable initialAppointments={mockAppointments} />)

    // Filter by status 'confirmada'
    fireEvent.click(screen.getByRole("button", { name: /Confirmadas/i }))
    expect(screen.getByText("Carlos Mendoza")).toBeInTheDocument()
    expect(screen.queryByText("Laura Restrepo")).not.toBeInTheDocument()

    // Reset status filter to 'Todas'
    fireEvent.click(screen.getByRole("button", { name: /Todas/i }))
    expect(screen.getByText("Laura Restrepo")).toBeInTheDocument()

    // Filter by dentist dropdown
    const dentistSelect = screen.getByLabelText("Filtrar por odontólogo")
    fireEvent.change(dentistSelect, { target: { value: "dent-2" } })
    expect(screen.queryByText("Carlos Mendoza")).not.toBeInTheDocument()
    expect(screen.getByText("Laura Restrepo")).toBeInTheDocument()

    // Filter by search input
    fireEvent.change(dentistSelect, { target: { value: "all" } })
    const searchInput = screen.getByPlaceholderText(/Buscar por paciente, documento, odontólogo/i)
    fireEvent.change(searchInput, { target: { value: "10203040" } })
    expect(screen.getByText("Carlos Mendoza")).toBeInTheDocument()
    expect(screen.queryByText("Laura Restrepo")).not.toBeInTheDocument()
  })

  it("3. switches between List view and Weekly Calendar view with week navigation", () => {
    render(<AppointmentsTable initialAppointments={mockAppointments} />)

    const calendarBtn = screen.getByRole("button", { name: /Calendario/i })
    fireEvent.click(calendarBtn)

    // Weekly calendar header & navigation buttons
    expect(screen.getByText(/Semana:/i)).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /Anterior/i })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /Hoy/i })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /Siguiente/i })).toBeInTheDocument()

    // Today's appointments appear in the weekly calendar grid
    expect(screen.getByText("Carlos Mendoza")).toBeInTheDocument()
    expect(screen.getByText("Laura Restrepo")).toBeInTheDocument()

    // Navigate to next week -> current week's appointments are not in next week's grid
    fireEvent.click(screen.getByRole("button", { name: /Siguiente/i }))
    expect(screen.queryByText("Carlos Mendoza")).not.toBeInTheDocument()

    // Click 'Hoy' -> returns to current week
    fireEvent.click(screen.getByRole("button", { name: /Hoy/i }))
    expect(screen.getByText("Carlos Mendoza")).toBeInTheDocument()
  })
})
