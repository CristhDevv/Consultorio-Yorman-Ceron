import React from "react"
import Link from "next/link"
import { getCurrentUserWithRole } from "@/shared/lib/supabase/auth"
import { getAppointmentById } from "@/domains/appointments/actions"
import AppointmentStatusControl from "@/domains/appointments/components/AppointmentStatusControl"
import PaymentForm from "@/domains/finance/components/PaymentForm"
import { getAppointmentPayments } from "@/domains/finance/actions"
import { Button } from "@/shared/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card"
import { buildWhatsAppReminderUrl } from "@/shared/lib/export"
import { MessageCircle } from "lucide-react"

interface PageProps {
  params: Promise<{ id: string }>
}

type AppointmentStatus = "programada" | "confirmada" | "completada" | "cancelada" | "no_asistio"

const STATUS_CONFIG: Record<AppointmentStatus, { label: string; className: string }> = {
  programada: {
    label: "Programada",
    className: "bg-blue-50 border border-blue-200 text-blue-700",
  },
  confirmada: {
    label: "Confirmada",
    className: "bg-teal-50 border border-teal-250 text-teal-755",
  },
  completada: {
    label: "Completada",
    className: "bg-emerald-50 border border-emerald-250 text-emerald-700",
  },
  cancelada: {
    label: "Cancelada",
    className: "bg-red-50 border border-red-200 text-red-700",
  },
  no_asistio: {
    label: "No asistió",
    className: "bg-amber-50 border border-amber-200 text-amber-700",
  },
}

function StatusBadge({ status }: { status: string }) {
  const config = STATUS_CONFIG[status as AppointmentStatus] ?? {
    label: status,
    className: "bg-gray-50 border border-gray-200 text-gray-700",
  }

  return (
    <span className={`text-xs px-3 py-1 rounded-full font-bold uppercase tracking-wider ${config.className}`}>
      {config.label}
    </span>
  )
}

function formatDateTime(isoString: string): string {
  try {
    const date = new Date(isoString)
    return date.toLocaleString("es-CO", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
      timeZone: "UTC",
    })
  } catch {
    return isoString
  }
}

function formatCurrency(amount: number) {
  return amount.toLocaleString("es-CO", {
    style: "currency",
    currency: "COP",
    minimumFractionDigits: 0,
  })
}

export default async function AppointmentDetailPage({ params }: PageProps) {
  const { id } = await params

  // — Fetch paralelo: rol, cita y pagos ────────────────────────────────────
  // Las tres queries son independientes entre sí → Promise.all
  const [{ role }, appointment, paymentsResult] = await Promise.all([
    getCurrentUserWithRole(),
    getAppointmentById(id),
    getAppointmentPayments(id),
  ])

  const isAdmin = role === "administrador"
  const appointmentPayments = paymentsResult.success ? paymentsResult.data : []

  if (!appointment) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4 max-w-3xl mx-auto">
        <Card className="bg-white border-border text-foreground max-w-md w-full text-center shadow-sm">
          <CardHeader>
            <CardTitle className="text-foreground text-xl font-bold">Cita No Encontrada</CardTitle>
            <CardDescription className="text-muted-foreground">
              La cita que buscas no existe o ha sido eliminada del sistema.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/appointments">
              <Button className="bg-primary hover:bg-primary/90 text-white w-full shadow-xs">
                Volver a la Agenda
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  const patientPhone = (appointment.patients as { phone?: string | null } | null)?.phone
  const waReminderUrl = buildWhatsAppReminderUrl({
    phone: patientPhone,
    patientName: appointment.patients?.full_name || "Paciente",
    startsAtIso: appointment.starts_at,
    dentistName: appointment.profiles?.full_name,
    branchName: appointment.branches?.name,
    reason: appointment.reason,
  })

  return (
    <div className="flex flex-col gap-6 max-w-3xl mx-auto">
      {/* Header con botón Volver y Editar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
        <div>
          <Link href="/appointments" className="text-xs text-primary font-semibold hover:underline flex items-center gap-1 mb-2">
            ← Volver a la Agenda
          </Link>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground flex items-center gap-3">
            Detalle de Cita
            <StatusBadge status={appointment.status} />
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {waReminderUrl && (
            <a
              href={waReminderUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3.5 py-2 rounded-lg shadow-xs transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Recordatorio WhatsApp</span>
            </a>
          )}
          <Link href={`/appointments/${appointment.id}/edit`}>
            <Button className="bg-white hover:bg-muted text-foreground border border-border font-semibold shadow-xs">
              Editar Cita Completa
            </Button>
          </Link>
        </div>
      </div>

      <div className="flex flex-col gap-6">
        {/* Card de Información Básica */}
        <Card className="bg-white border-border text-foreground shadow-sm">
          <CardHeader className="border-b border-border">
            <CardTitle className="text-foreground text-lg font-bold">Información de la Consulta</CardTitle>
            <CardDescription className="text-muted-foreground">
              Historial y planificación de la cita clínica.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-5 pt-5">
            {/* Paciente */}
            <div className="grid grid-cols-3 gap-2">
              <span className="text-sm font-semibold text-muted-foreground">Paciente:</span>
              <div className="col-span-2">
                {appointment.patients ? (
                  <Link
                    href={`/patients/${appointment.patients.id}`}
                    className="text-sm font-bold text-primary hover:underline"
                  >
                    {appointment.patients.full_name}
                  </Link>
                ) : (
                  <span className="text-sm text-muted-foreground/60">—</span>
                )}
                {appointment.patients?.document_id && (
                  <span className="text-xs text-muted-foreground block">Doc: {appointment.patients.document_id}</span>
                )}
              </div>
            </div>

            {/* Odontólogo */}
            <div className="grid grid-cols-3 gap-2">
              <span className="text-sm font-semibold text-muted-foreground">Odontólogo:</span>
              <span className="col-span-2 text-sm text-foreground">
                {appointment.profiles?.full_name ?? <span className="text-muted-foreground/60">—</span>}
              </span>
            </div>

            {/* Sucursal */}
            <div className="grid grid-cols-3 gap-2">
              <span className="text-sm font-semibold text-muted-foreground">Sucursal:</span>
              <span className="col-span-2 text-sm text-foreground font-semibold">
                {appointment.branches?.name ?? <span className="text-muted-foreground/60">—</span>}
              </span>
            </div>

            {/* Fecha y Hora */}
            <div className="grid grid-cols-3 gap-2">
              <span className="text-sm font-semibold text-muted-foreground">Fecha y Hora:</span>
              <span className="col-span-2 text-sm text-foreground capitalize">
                {formatDateTime(appointment.starts_at)}
              </span>
            </div>

            {/* Duración */}
            <div className="grid grid-cols-3 gap-2">
              <span className="text-sm font-semibold text-muted-foreground">Duración:</span>
              <span className="col-span-2 text-sm text-foreground">
                {appointment.duration_minutes} minutos
              </span>
            </div>

            {/* Costo Cita */}
            <div className="grid grid-cols-3 gap-2">
              <span className="text-sm font-semibold text-muted-foreground">Costo Cita:</span>
              <span className="col-span-2 text-sm text-foreground font-bold">
                {appointment.amount !== null && appointment.amount !== undefined ? (
                  formatCurrency(appointment.amount)
                ) : (
                  <span className="text-red-500 italic font-normal">Sin costo asignado. Edita la cita para definirlo.</span>
                )}
              </span>
            </div>

            {/* Motivo */}
            <div className="grid grid-cols-3 gap-2 border-t border-border/60 pt-4">
              <span className="text-sm font-semibold text-muted-foreground">Motivo:</span>
              <span className="col-span-2 text-sm text-foreground bg-muted/20 p-3 rounded-lg border border-border">
                {appointment.reason || <span className="text-muted-foreground/60 italic">No especificado</span>}
              </span>
            </div>

            {/* Notas */}
            <div className="grid grid-cols-3 gap-2">
              <span className="text-sm font-semibold text-muted-foreground">Notas / Observaciones:</span>
              <span className="col-span-2 text-sm text-foreground bg-muted/20 p-3 rounded-lg border border-border">
                {appointment.notes || <span className="text-muted-foreground/60 italic">Sin observaciones</span>}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Control Rápido de Estado */}
        <AppointmentStatusControl appointmentId={appointment.id} currentStatus={appointment.status} />

        {/* Registro de Pagos — solo visible para administradores */}
        {isAdmin && appointment.patients?.id && (
          <div className="flex flex-col gap-6">
            <PaymentForm
              appointmentId={appointment.id}
              patientId={appointment.patients.id}
            />

            {/* Desglose de Cobros y Abonos */}
            <Card className="bg-white border-border text-foreground shadow-sm">
              <CardHeader className="border-b border-border">
                <CardTitle className="text-foreground text-lg font-bold">Desglose de Cobros y Abonos</CardTitle>
                <CardDescription className="text-muted-foreground">
                  Registro cronológico de entradas y anulaciones de saldo para esta cita.
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-5 flex flex-col gap-4">
                {appointmentPayments.length === 0 ? (
                  <div className="text-center py-6 text-muted-foreground text-sm italic">
                    No se han registrado pagos o abonos para esta cita aún.
                  </div>
                ) : (
                  <div className="flex flex-col gap-4">
                    {/* Resumen Financiero de la Cita */}
                    <div className="grid grid-cols-3 gap-4 bg-muted/20 border border-border p-4 rounded-xl text-center">
                      <div>
                        <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider block">Costo Cita</span>
                        <p className="text-sm font-extrabold text-foreground mt-0.5">
                          {appointment.amount !== null && appointment.amount !== undefined ? formatCurrency(appointment.amount) : "—"}
                        </p>
                      </div>
                      <div>
                        <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider block">Total Abonado</span>
                        <p className="text-sm font-extrabold text-emerald-600 mt-0.5">
                          {formatCurrency(
                            appointmentPayments
                              .filter((p) => p.type === "pago" && !p.isReversed)
                              .reduce((acc, p) => acc + p.amount, 0)
                          )}
                        </p>
                      </div>
                      <div>
                        <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider block">Saldo Restante</span>
                        <p className="text-sm font-extrabold text-slate-700 mt-0.5">
                          {appointment.amount !== null && appointment.amount !== undefined
                            ? formatCurrency(
                                Math.max(
                                  0,
                                  appointment.amount -
                                    appointmentPayments
                                      .filter((p) => p.type === "pago" && !p.isReversed)
                                      .reduce((acc, p) => acc + p.amount, 0)
                                )
                              )
                            : "—"}
                        </p>
                      </div>
                    </div>

                    {/* Lista de Movimientos */}
                    <div className="flex flex-col gap-2 max-h-[250px] overflow-y-auto pr-1">
                      {appointmentPayments.map((p) => {
                        const isPago = p.type === "pago"
                        return (
                          <div
                            key={p.id}
                            className={`flex items-center justify-between p-3 rounded-lg border text-xs ${
                              isPago
                                ? p.isReversed
                                  ? "bg-slate-50 border-slate-200 line-through text-slate-400"
                                  : "bg-emerald-50/10 border-emerald-100 text-slate-700"
                                : "bg-amber-50/10 border-amber-100 text-slate-700"
                            }`}
                          >
                            <div className="flex flex-col gap-0.5">
                              <div className="flex items-center gap-2">
                                <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider ${
                                  isPago
                                    ? p.isReversed
                                      ? "bg-slate-100 text-slate-400 border border-slate-200"
                                      : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                    : "bg-amber-50 text-amber-700 border border-amber-200"
                                }`}>
                                  {isPago ? (p.isReversed ? "pago revertido" : "abono") : "reverso"}
                                </span>
                                <span className="text-[10px] text-muted-foreground font-mono">
                                  {new Date(p.createdAt).toLocaleString("es-CO", {
                                    day: "2-digit",
                                    month: "short",
                                    hour: "2-digit",
                                    minute: "2-digit",
                                    hour12: true,
                                  })}
                                </span>
                              </div>
                            </div>
                            <span className={`font-bold ${isPago ? (p.isReversed ? "text-slate-400" : "text-emerald-600") : "text-amber-600"}`}>
                              {isPago ? "+" : "-"} {formatCurrency(p.amount)}
                            </span>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}
