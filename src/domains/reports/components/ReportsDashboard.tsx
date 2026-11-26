"use client"

import React, { useState } from "react"
import { Button } from "@/shared/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/components/ui/table"
import type { ActionResult } from "../actions"
import type { FinancialReportResponse } from "../types"
import { Download } from "lucide-react"
import { downloadCsv } from "@/shared/lib/export"

interface ReportsDashboardProps {
  onFetchReport: (dateFrom: string, dateTo: string) => Promise<ActionResult<FinancialReportResponse>>
}

export default function ReportsDashboard({ onFetchReport }: ReportsDashboardProps) {
  const [dateFrom, setDateFrom] = useState("")
  const [dateTo, setDateTo] = useState("")
  const [commissionRate, setCommissionRate] = useState<number>(40)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [reportData, setReportData] = useState<FinancialReportResponse | null>(null)

  const applyQuickPeriod = (period: "today" | "week" | "month" | "prev_month" | "year") => {
    const now = new Date()
    const y = now.getFullYear()
    const m = now.getMonth()
    const pad = (n: number) => String(n).padStart(2, "0")
    const fmt = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

    if (period === "today") {
      const s = fmt(now)
      setDateFrom(s)
      setDateTo(s)
    } else if (period === "week") {
      const day = now.getDay()
      const diff = day === 0 ? -6 : 1 - day
      const monday = new Date(y, m, now.getDate() + diff)
      setDateFrom(fmt(monday))
      setDateTo(fmt(now))
    } else if (period === "month") {
      const first = new Date(y, m, 1)
      const last = new Date(y, m + 1, 0)
      setDateFrom(fmt(first))
      setDateTo(fmt(last))
    } else if (period === "prev_month") {
      const first = new Date(y, m - 1, 1)
      const last = new Date(y, m, 0)
      setDateFrom(fmt(first))
      setDateTo(fmt(last))
    } else if (period === "year") {
      setDateFrom(`${y}-01-01`)
      setDateTo(`${y}-12-31`)
    }
  }

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault()
    if (!dateFrom || !dateTo) {
      setError("Por favor seleccione ambas fechas.")
      return
    }

    setIsLoading(true)
    setError("")

    try {
      // Add timezone boundaries or pass direct ISO strings
      const result = await onFetchReport(
        new Date(dateFrom).toISOString(),
        new Date(dateTo + "T23:59:59.999Z").toISOString()
      )

      if (result.success) {
        setReportData(result.data)
      } else {
        setError(result.error)
        setReportData(null)
      }
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : "Ocurrió un error inesperado al generar el reporte."
      setError(errMsg)
      setReportData(null)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex flex-col gap-8 max-w-5xl mx-auto">
      {/* Selector de rango de fechas */}
      <Card className="bg-white border-border text-foreground shadow-sm">
        <CardHeader>
          <CardTitle className="text-foreground text-lg font-bold">Rango de Consulta</CardTitle>
          <CardDescription className="text-muted-foreground">
            Seleccione el período de fechas para analizar la facturación y flujos de caja.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Atajos de Período */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mr-1">
              Períodos rápidos:
            </span>
            {[
              { id: "today", label: "Hoy" },
              { id: "week", label: "Esta Semana" },
              { id: "month", label: "Este Mes" },
              { id: "prev_month", label: "Mes Anterior" },
              { id: "year", label: "Este Año" },
            ].map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => applyQuickPeriod(p.id as "today" | "week" | "month" | "prev_month" | "year")}
                className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-teal-50 text-slate-700 hover:text-teal-800 border border-slate-200 hover:border-teal-200 transition-colors cursor-pointer"
              >
                {p.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleGenerate} className="flex flex-col sm:flex-row sm:items-end gap-4">
            <div className="flex flex-col gap-1.5 flex-1">
              <label htmlFor="date-from-input" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Fecha Desde
              </label>
              <input
                id="date-from-input"
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="bg-white border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
              />
            </div>

            <div className="flex flex-col gap-1.5 flex-1">
              <label htmlFor="date-to-input" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Fecha Hasta
              </label>
              <input
                id="date-to-input"
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="bg-white border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
              />
            </div>

            <Button
              id="btn-generar-reporte"
              type="submit"
              disabled={isLoading}
              className="bg-primary hover:bg-primary/90 text-white font-medium h-10 px-6 shrink-0 shadow-xs"
            >
              {isLoading ? "Generando..." : "Generar Reporte"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Mensaje de error */}
      {error && (
        <div id="report-error-banner" className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm shadow-xs">
          ✗ {error}
        </div>
      )}

      {/* Estado vacío explícito */}
      {reportData === null && !isLoading && !error && (
        <div id="report-empty-state" className="bg-white border border-border rounded-xl p-10 text-center text-muted-foreground shadow-sm">
          <span className="text-4xl block mb-2">📊</span>
          <p className="font-bold text-foreground mb-1">Ningún rango seleccionado</p>
          <p className="text-sm">Por favor, elija las fechas de inicio y fin para cargar los indicadores de agregación financiera.</p>
        </div>
      )}

      {/* Cargando */}
      {isLoading && (
        <div id="report-loading-state" className="text-center py-10 text-muted-foreground font-medium">
          Cargando datos agregados...
        </div>
      )}

      {/* Renderizado de Reportes si hay datos */}
      {reportData !== null && !isLoading && (
        <div id="report-content" className="flex flex-col gap-8">
          <div className="flex justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() =>
                downloadCsv(
                  `reporte-financiero-${dateFrom}-a-${dateTo}.csv`,
                  [
                    "Categoría",
                    "Detalle",
                    "Total Pagado (COP)",
                    "Total Reversado (COP)",
                    "Neto (COP)",
                    `Comisión Odontólogo (${commissionRate}%)`,
                    `Utilidad Clínica (${100 - commissionRate}%)`,
                  ],
                  [
                    [
                      "GLOBAL",
                      `Consolidado (${dateFrom} a ${dateTo})`,
                      reportData.totales.total_pagado,
                      reportData.totales.total_reversado,
                      reportData.totales.neto,
                      Math.round((reportData.totales.neto * commissionRate) / 100),
                      Math.round((reportData.totales.neto * (100 - commissionRate)) / 100),
                    ],
                    ...reportData.por_odontologo.map((d) => [
                      "POR ODONTÓLOGO",
                      d.dentist_name,
                      d.total_pagado,
                      d.total_reversado,
                      d.neto,
                      Math.round((d.neto * commissionRate) / 100),
                      Math.round((d.neto * (100 - commissionRate)) / 100),
                    ]),
                    ...reportData.por_tipo_cita.map((t) => [
                      "POR TIPO DE CITA",
                      t.appointment_reason,
                      t.total_pagado,
                      t.total_reversado,
                      t.neto,
                      "",
                      "",
                    ]),
                  ]
                )
              }
              className="border-border text-foreground hover:bg-slate-50 text-xs font-bold rounded-xl flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Exportar Reporte CSV</span>
            </Button>
          </div>
          {/* Totales Globales */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="bg-white border-border text-foreground shadow-sm">
              <CardHeader className="pb-2">
                <CardDescription className="text-muted-foreground text-xs font-bold uppercase tracking-wider">Total Recaudado</CardDescription>
                <CardTitle className="text-emerald-600 text-3xl font-extrabold" id="total-pagado-value">
                  ${reportData.totales.total_pagado.toLocaleString("es-CO", { minimumFractionDigits: 2 })}
                </CardTitle>
              </CardHeader>
            </Card>

            <Card className="bg-white border-border text-foreground shadow-sm">
              <CardHeader className="pb-2">
                <CardDescription className="text-muted-foreground text-xs font-bold uppercase tracking-wider">Total Reversado</CardDescription>
                <CardTitle className="text-amber-600 text-3xl font-extrabold" id="total-reversado-value">
                  ${reportData.totales.total_reversado.toLocaleString("es-CO", { minimumFractionDigits: 2 })}
                </CardTitle>
              </CardHeader>
            </Card>

            <Card className="bg-white border-border text-foreground shadow-sm">
              <CardHeader className="pb-2">
                <CardDescription className="text-muted-foreground text-xs font-bold uppercase tracking-wider">Ingreso Neto</CardDescription>
                <CardTitle className="text-foreground text-3xl font-extrabold" id="total-neto-value">
                  ${reportData.totales.neto.toLocaleString("es-CO", { minimumFractionDigits: 2 })}
                </CardTitle>
              </CardHeader>
            </Card>
          </div>

          {/* Desglose por Odontólogo + Liquidación de Comisiones */}
          <Card className="bg-white border-border text-foreground shadow-sm overflow-hidden">
            <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <CardTitle className="text-foreground text-lg font-bold">Desglose por Odontólogo</CardTitle>
                <CardDescription className="text-muted-foreground">
                  Agrupación del flujo financiero y liquidación automática de honorarios según el profesional a cargo.
                </CardDescription>
              </div>
              <div className="flex items-center gap-2 bg-teal-50/70 border border-teal-200 px-3 py-1.5 rounded-xl shrink-0">
                <label htmlFor="commission-rate-input" className="text-xs font-bold text-teal-900">
                  % Comisión Doctor:
                </label>
                <input
                  id="commission-rate-input"
                  type="number"
                  min={0}
                  max={100}
                  value={commissionRate}
                  onChange={(e) => {
                    const v = Number(e.target.value)
                    setCommissionRate(isNaN(v) ? 0 : Math.min(100, Math.max(0, v)))
                  }}
                  className="w-16 bg-white border border-teal-300 rounded-lg px-2 py-1 text-xs font-mono font-extrabold text-teal-900 text-center focus:outline-none"
                />
                <span className="text-xs font-bold text-teal-800">%</span>
              </div>
            </CardHeader>
            <CardContent className="p-0 border-t border-border">
              <Table>
                <TableHeader className="bg-muted/40">
                  <TableRow className="border-b border-border hover:bg-transparent">
                    <TableHead className="text-muted-foreground font-semibold">Odontólogo</TableHead>
                    <TableHead className="text-right text-muted-foreground font-semibold">Total Pagado</TableHead>
                    <TableHead className="text-right text-muted-foreground font-semibold">Total Reversado</TableHead>
                    <TableHead className="text-right text-muted-foreground font-semibold">Neto</TableHead>
                    <TableHead className="text-right text-teal-700 font-bold">
                      Honorarios ({commissionRate}%)
                    </TableHead>
                    <TableHead className="text-right text-emerald-700 font-bold">
                      Clínica ({100 - commissionRate}%)
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {reportData.por_odontologo.length === 0 ? (
                    <TableRow className="border-b border-border hover:bg-transparent">
                      <TableCell colSpan={6} className="text-center py-6 text-muted-foreground">
                        No hay movimientos registrados para ningún odontólogo en este rango.
                      </TableCell>
                    </TableRow>
                  ) : (
                    reportData.por_odontologo.map((item) => {
                      const doctorFee = Math.max(0, (item.neto * commissionRate) / 100)
                      const clinicShare = Math.max(0, item.neto - doctorFee)
                      return (
                        <TableRow key={item.dentist_id} className="border-b border-border hover:bg-muted/30 transition-colors">
                          <TableCell className="font-semibold text-foreground">{item.dentist_name}</TableCell>
                          <TableCell className="text-right">${item.total_pagado.toLocaleString("es-CO", { minimumFractionDigits: 2 })}</TableCell>
                          <TableCell className="text-right text-red-650">${item.total_reversado.toLocaleString("es-CO", { minimumFractionDigits: 2 })}</TableCell>
                          <TableCell className="text-right font-bold text-foreground">${item.neto.toLocaleString("es-CO", { minimumFractionDigits: 2 })}</TableCell>
                          <TableCell className="text-right font-mono font-bold text-teal-700 bg-teal-50/30">
                            ${doctorFee.toLocaleString("es-CO", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                          </TableCell>
                          <TableCell className="text-right font-mono font-bold text-emerald-700 bg-emerald-50/30">
                            ${clinicShare.toLocaleString("es-CO", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                          </TableCell>
                        </TableRow>
                      )
                    })
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Desglose por Tipo de Cita */}
          <Card className="bg-white border-border text-foreground shadow-sm overflow-hidden">
            <CardHeader>
              <CardTitle className="text-foreground text-lg font-bold">Desglose por Tipo de Cita</CardTitle>
              <CardDescription className="text-muted-foreground">
                Distribución de ingresos y reversos según el tipo clínico de cita programada.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0 border-t border-border">
              <Table>
                <TableHeader className="bg-muted/40">
                  <TableRow className="border-b border-border hover:bg-transparent">
                    <TableHead className="text-muted-foreground font-semibold">Tipo de Cita</TableHead>
                    <TableHead className="text-right text-muted-foreground font-semibold">Total Pagado</TableHead>
                    <TableHead className="text-right text-muted-foreground font-semibold">Total Reversado</TableHead>
                    <TableHead className="text-right text-muted-foreground font-semibold">Neto</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {reportData.por_tipo_cita.length === 0 ? (
                    <TableRow className="border-b border-border hover:bg-transparent">
                      <TableCell colSpan={4} className="text-center py-6 text-muted-foreground">
                        No hay movimientos asociados a ningún tipo de cita en este rango.
                      </TableCell>
                    </TableRow>
                  ) : (
                    reportData.por_tipo_cita.map((item, idx) => (
                      <TableRow key={idx} className="border-b border-border hover:bg-muted/30 transition-colors">
                        <TableCell className="font-semibold text-foreground capitalize">{item.appointment_reason}</TableCell>
                        <TableCell className="text-right">${item.total_pagado.toLocaleString("es-CO", { minimumFractionDigits: 2 })}</TableCell>
                        <TableCell className="text-right text-red-650">${item.total_reversado.toLocaleString("es-CO", { minimumFractionDigits: 2 })}</TableCell>
                        <TableCell className="text-right font-bold text-foreground">${item.neto.toLocaleString("es-CO", { minimumFractionDigits: 2 })}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
