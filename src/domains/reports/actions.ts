"use server"

import { createClient } from "@/shared/lib/supabase/server"
import { FinancialReportResponse } from "./types"
import { getCurrentUserWithRole } from "@/shared/lib/supabase/auth"
import { resolveActiveBranch } from "@/domains/branches/session"
import { ALL_BRANCHES_VALUE } from "@/domains/branches/constants"

export type ActionResult<T = null> =
  | { success: true; data: T }
  | { success: false; error: string }

/**
 * Fallback en servidor para calcular el reporte financiero cuando la RPC de BD
 * aún tiene el bug de agregación anidada (`aggregate function calls cannot be nested`).
 */
async function computeFinancialReportFallback(
  supabase: Awaited<ReturnType<typeof createClient>>,
  dateFrom: string,
  dateTo: string,
  activeBranchId: string | null,
  role: string | null
): Promise<ActionResult<FinancialReportResponse>> {
  if (role !== "administrador") {
    return {
      success: false,
      error: "Acceso denegado. Solo los administradores pueden consultar reportes financieros.",
    }
  }

  let query = supabase
    .from("patient_payments")
    .select(`
      amount,
      type,
      branch_id,
      appointments (
        dentist_id,
        reason,
        profiles (
          full_name
        )
      )
    `)
    .gte("created_at", dateFrom)
    .lte("created_at", dateTo)

  if (
    activeBranchId &&
    activeBranchId !== "all" &&
    activeBranchId !== ALL_BRANCHES_VALUE
  ) {
    query = query.eq("branch_id", activeBranchId)
  }

  const { data: rows, error } = await query
  if (error) {
    return { success: false, error: error.message }
  }

  let totalPagado = 0
  let totalReversado = 0

  const byDentist = new Map<
    string,
    { dentist_id: string; dentist_name: string; total_pagado: number; total_reversado: number; neto: number }
  >()
  const byType = new Map<
    string,
    { appointment_reason: string; total_pagado: number; total_reversado: number; neto: number }
  >()

  for (const row of rows || []) {
    const amount = Number(row.amount || 0)
    const isPago = row.type === "pago"
    const isReverso = row.type === "reverso"

    if (isPago) totalPagado += amount
    if (isReverso) totalReversado += amount

    const appt = row.appointments as unknown as {
      dentist_id?: string
      reason?: string | null
      profiles?: { full_name?: string | null } | null
    } | null

    if (appt?.dentist_id) {
      const existing = byDentist.get(appt.dentist_id) ?? {
        dentist_id: appt.dentist_id,
        dentist_name: appt.profiles?.full_name || "Odontólogo",
        total_pagado: 0,
        total_reversado: 0,
        neto: 0,
      }
      if (isPago) {
        existing.total_pagado += amount
        existing.neto += amount
      } else if (isReverso) {
        existing.total_reversado += amount
        existing.neto -= amount
      }
      byDentist.set(appt.dentist_id, existing)
    }

    const reasonKey = appt?.reason || "Sin tipo"
    const existingType = byType.get(reasonKey) ?? {
      appointment_reason: reasonKey,
      total_pagado: 0,
      total_reversado: 0,
      neto: 0,
    }
    if (isPago) {
      existingType.total_pagado += amount
      existingType.neto += amount
    } else if (isReverso) {
      existingType.total_reversado += amount
      existingType.neto -= amount
    }
    byType.set(reasonKey, existingType)
  }

  return {
    success: true,
    data: {
      totales: {
        total_pagado: totalPagado,
        total_reversado: totalReversado,
        neto: totalPagado - totalReversado,
      },
      por_odontologo: Array.from(byDentist.values()).sort((a, b) =>
        a.dentist_name.localeCompare(b.dentist_name)
      ),
      por_tipo_cita: Array.from(byType.values()).sort((a, b) =>
        a.appointment_reason.localeCompare(b.appointment_reason)
      ),
    },
  }
}

/**
 * Server Action to fetch financial aggregation report by date range.
 * Validates session and calls the get_financial_report RPC.
 * Only administrators are authorized.
 */
export async function getFinancialReport(
  dateFrom: string,
  dateTo: string
): Promise<ActionResult<FinancialReportResponse>> {
  const supabase = await createClient()

  // 1. Session verification
  const { user, role } = await getCurrentUserWithRole()

  if (!user) {
    return { success: false, error: "No hay sesión activa. Por favor inicia sesión." }
  }

  const { activeBranchId } = await resolveActiveBranch(user.id, role || "")

  // 2. Call RPC get_financial_report with branch filter
  const { data, error: rpcError } = await supabase.rpc("get_financial_report", {
    p_date_from: dateFrom,
    p_date_to: dateTo,
    p_branch_id: activeBranchId || null,
  })

  if (rpcError) {
    if (rpcError.message.includes("aggregate function calls cannot be nested")) {
      return computeFinancialReportFallback(supabase, dateFrom, dateTo, activeBranchId, role)
    }
    if (
      rpcError.message.includes("Acceso denegado") ||
      rpcError.message.includes("permission denied")
    ) {
      return {
        success: false,
        error: "Acceso denegado. Solo los administradores pueden consultar reportes financieros.",
      }
    }
    return { success: false, error: rpcError.message }
  }

  return {
    success: true,
    data: data as unknown as FinancialReportResponse,
  }
}
