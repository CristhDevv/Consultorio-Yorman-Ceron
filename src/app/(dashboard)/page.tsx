import { getCurrentUserWithRole } from "@/shared/lib/supabase/auth"
import { createClient } from "@/shared/lib/supabase/server"
import { redirect } from "next/navigation"
import { resolveActiveBranch } from "@/domains/branches/session"
import { ALL_BRANCHES_VALUE } from "@/domains/branches/constants"
import {
  Users,
  CalendarDays,
  Package,
  DollarSign,
  BarChart3,
  MessageSquare,
  AlertTriangle,
  PlusCircle,
  CheckCircle2,
  CreditCard,
  UserCheck,
  ChevronRight,
} from "lucide-react"
import Link from "next/link"
import { StatusBadge } from "@/shared/components/ui/status-badge"
import { KPICard } from "@/shared/components/ui/kpi-card"
import {
  getExecutiveFinancialOverview,
  getAccountsReceivableList,
} from "@/domains/finance/actions"
import OnboardingTour from "@/shared/components/OnboardingTour"

export default async function DashboardPage() {
  const { user, profile, role } = await getCurrentUserWithRole()

  if (!user || !profile) {
    redirect("/login")
  }

  const isAdmin = role === "administrador"
  const firstName = profile?.full_name?.trim().split(" ")[0] || "Doctor(a)"

  // — Sincronización de Sucursal Activa ───────────────────────────────────────
  const { activeBranchId } = await resolveActiveBranch(user.id, role || "")
  const isSpecificBranch = activeBranchId && activeBranchId !== ALL_BRANCHES_VALUE

  const supabase = await createClient()

  // — Rango del día actual en zona horaria de Colombia (America/Bogota) ──────
  // Las citas se almacenan con la fecha YYYY-MM-DD elegida en formato ISO UTC.
  // Obtenemos la fecha calendario actual en Bogotá para evitar que después de
  // las 19:00 COT (00:00 UTC) el servidor muestre las citas del día siguiente.
  const bogotaTodayStr = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Bogota",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date())
  const todayStartIso = `${bogotaTodayStr}T00:00:00.000Z`
  const todayEndIso = `${bogotaTodayStr}T23:59:59.999Z`

  // — Ejecución en paralelo de todas las consultas para máxima velocidad ─────
  let patientsCountQuery = supabase
    .from("patients")
    .select("*", { count: "exact", head: true })
  if (isSpecificBranch) {
    patientsCountQuery = patientsCountQuery.eq("branch_id", activeBranchId)
  }

  let todayApptsQuery = supabase
    .from("appointments")
    .select(`
      id,
      starts_at,
      duration_minutes,
      status,
      reason,
      amount,
      patients (
        id,
        full_name,
        phone,
        document_id
      ),
      profiles (
        full_name
      ),
      branches (
        name
      )
    `)
    .gte("starts_at", todayStartIso)
    .lte("starts_at", todayEndIso)
    .order("starts_at", { ascending: true })

  if (isSpecificBranch) {
    todayApptsQuery = todayApptsQuery.eq("branch_id", activeBranchId)
  }

  let lowStockQuery = supabase
    .from("inventory_products")
    .select("id, name, current_stock, min_stock, unit")
    .order("current_stock", { ascending: true })

  if (isSpecificBranch) {
    lowStockQuery = lowStockQuery.eq("branch_id", activeBranchId)
  }

  const [
    { count: totalPatients },
    { data: todayAppointmentsRaw },
    { data: inventoryProducts },
    financialOverviewRes,
    receivableRes,
  ] = await Promise.all([
    patientsCountQuery,
    todayApptsQuery,
    isAdmin ? lowStockQuery : Promise.resolve({ data: [] }),
    isAdmin ? getExecutiveFinancialOverview() : Promise.resolve({ success: false, data: null }),
    isAdmin ? getAccountsReceivableList() : Promise.resolve({ success: false, data: [] }),
  ])

  const todayAppointments = todayAppointmentsRaw || []
  const lowStockItems = (inventoryProducts || []).filter(
    (p) => p.current_stock <= p.min_stock
  )

  const metrics = financialOverviewRes.success && financialOverviewRes.data ? financialOverviewRes.data : {
    totalRevenue: 0,
    monthlyRevenue: 0,
    totalExpenses: 0,
    monthlyExpenses: 0,
    netProfit: 0,
    monthlyNetProfit: 0,
    profitMargin: 0,
    totalAccountsReceivable: 0,
    pendingAppointmentsCount: 0,
    totalPaymentsCount: 0,
    cashFlow: 0,
  }

  const accountsReceivable = receivableRes.success && receivableRes.data ? receivableRes.data.slice(0, 4) : []

  const formatCurrency = (amount: number) => {
    return amount.toLocaleString("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0,
    })
  }

  const todayFormatted = new Date().toLocaleDateString("es-CO", {
    timeZone: "America/Bogota",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  })

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <OnboardingTour />
      {/* ─── Command Center Hero Banner ─────────────────────────────────── */}
      <div
        className="rounded-3xl overflow-hidden shadow-sm relative text-white p-6 sm:p-8"
        style={{
          background: "linear-gradient(135deg, #00C8B4 0%, #009E8E 60%, #007065 100%)",
        }}
      >
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-xl">
            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-md border border-white/30 rounded-full px-3 py-1 text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
              <span className="capitalize">{todayFormatted}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              ¡Bienvenido, {firstName}! 👋
            </h1>
            <p className="text-sm opacity-90 leading-relaxed">
              Centro de comando y control operativo. Gestiona citas de hoy, seguimiento de pacientes y flujo financiero.
            </p>
          </div>

          {/* Quick Action CTAs */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              href="/appointments/new"
              className="inline-flex items-center gap-2 bg-white text-teal-800 hover:bg-teal-50 px-4 py-2.5 rounded-xl font-bold text-xs shadow-md transition-all duration-150 hover:scale-102"
            >
              <PlusCircle className="w-4 h-4 text-teal-600" />
              <span>Agendar Cita</span>
            </Link>
            <Link
              href="/patients/new"
              className="inline-flex items-center gap-2 bg-white/15 hover:bg-white/25 border border-white/30 text-white px-4 py-2.5 rounded-xl font-bold text-xs backdrop-blur-xs transition-all duration-150"
            >
              <Users className="w-4 h-4" />
              <span>Nuevo Paciente</span>
            </Link>
            {isAdmin && (
              <Link
                href="/finance"
                className="inline-flex items-center gap-2 bg-white/15 hover:bg-white/25 border border-white/30 text-white px-4 py-2.5 rounded-xl font-bold text-xs backdrop-blur-xs transition-all duration-150"
              >
                <CreditCard className="w-4 h-4" />
                <span>Cobros</span>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* ─── KPI Metrics Grid ────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title="Citas de Hoy"
          value={todayAppointments.length}
          subtitle={`${todayAppointments.filter((a) => a.status === "confirmada" || a.status === "programada").length} activas`}
          icon={CalendarDays}
          colorTheme="blue"
        />

        <KPICard
          title="Total Pacientes"
          value={totalPatients || 0}
          subtitle="Directorio clínico"
          icon={Users}
          colorTheme="teal"
        />

        {isAdmin ? (
          <>
            <KPICard
              title="Ingresos del Mes"
              value={formatCurrency(metrics.monthlyRevenue)}
              subtitle={`Utilidad: ${formatCurrency(metrics.monthlyNetProfit)}`}
              icon={BarChart3}
              colorTheme="emerald"
            />

            <KPICard
              title="Por Cobrar"
              value={formatCurrency(metrics.totalAccountsReceivable)}
              subtitle={`${metrics.pendingAppointmentsCount} tratamientos pendientes`}
              icon={DollarSign}
              colorTheme="amber"
            />
          </>
        ) : (
          <>
            <KPICard
              title="Citas Confirmadas"
              value={todayAppointments.filter((a) => a.status === "confirmada").length}
              subtitle="Listas para atender"
              icon={UserCheck}
              colorTheme="emerald"
            />
            <KPICard
              title="Citas Completadas"
              value={todayAppointments.filter((a) => a.status === "completada").length}
              subtitle="Hoy finalizadas"
              icon={CheckCircle2}
              colorTheme="violet"
            />
          </>
        )}
      </div>

      {/* ─── Proactive Alerts (Low Stock / System Alerts) ────────────────── */}
      {isAdmin && lowStockItems.length > 0 && (
        <div className="bg-amber-50/80 border border-amber-200 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-2xs">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0 border border-amber-300">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-amber-900">
                Alerta de Inventario: {lowStockItems.length} insumo(s) con stock crítico
              </p>
              <p className="text-xs text-amber-800/90 mt-0.5">
                {lowStockItems.map((item) => `${item.name} (${item.current_stock} ${item.unit})`).slice(0, 3).join(", ")}
                {lowStockItems.length > 3 ? ` y ${lowStockItems.length - 3} más...` : ""}
              </p>
            </div>
          </div>
          <Link
            href="/inventory"
            className="text-xs font-bold text-amber-900 hover:text-amber-950 bg-white border border-amber-200 px-3 py-1.5 rounded-lg shadow-2xs hover:bg-amber-50 transition-colors shrink-0 flex items-center gap-1.5"
          >
            <span>Gestionar Insumos</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* ─── Core Two-Column Dashboard Content ──────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ── Left Column: Today's Agenda (2 Cols) ── */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-2xl border border-border shadow-xs overflow-hidden">
            <div className="px-5 py-4 border-b border-border flex items-center justify-between bg-slate-50/60">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center border border-teal-100">
                  <CalendarDays className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-[#1E293B]">Agenda de Citas para Hoy</h2>
                  <p className="text-[11px] text-[#64748B]">
                    {todayAppointments.length} cita(s) programada(s) para la jornada
                  </p>
                </div>
              </div>
              <Link
                href="/appointments"
                className="text-xs font-bold text-primary hover:text-primary/80 flex items-center gap-1 group"
              >
                <span>Ver agenda</span>
                <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>

            <div className="divide-y divide-border/60">
              {todayAppointments.length === 0 ? (
                <div className="py-12 px-4 text-center space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center mx-auto border border-teal-100">
                    <CalendarDays className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#1E293B]">No hay citas programadas para hoy</p>
                    <p className="text-xs text-[#64748B] max-w-sm mx-auto mt-1">
                      El horario está completamente libre. Puedes agendar citas para cualquier paciente.
                    </p>
                  </div>
                  <Link
                    href="/appointments/new"
                    className="inline-flex items-center gap-1.5 bg-primary text-white hover:bg-primary/90 text-xs font-bold px-4 py-2 rounded-xl transition-all shadow-2xs"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>Agendar Cita Ahora</span>
                  </Link>
                </div>
              ) : (
                todayAppointments.map((appt) => {
                  const startTime = new Date(appt.starts_at).toLocaleTimeString("es-CO", {
                    hour: "2-digit",
                    minute: "2-digit",
                    hour12: true,
                    timeZone: "UTC",
                  })

                  const patientData = appt.patients as { id: string; full_name: string; phone: string | null } | null
                  const profileData = appt.profiles as { full_name: string } | null

                  return (
                    <div
                      key={appt.id}
                      className="p-4 hover:bg-slate-50/80 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-16 text-center py-1.5 px-2 bg-slate-100 border border-slate-200 rounded-xl shrink-0">
                          <span className="text-xs font-bold text-[#1E293B] block font-mono">
                            {startTime}
                          </span>
                          <span className="text-[10px] text-[#64748B] block font-medium">
                            {appt.duration_minutes} min
                          </span>
                        </div>

                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <Link
                              href={`/patients/${patientData?.id || ""}`}
                              className="text-sm font-bold text-[#1E293B] hover:text-primary transition-colors"
                            >
                              {patientData?.full_name || "Paciente no especificado"}
                            </Link>
                            <StatusBadge status={appt.status} />
                          </div>

                          <p className="text-xs text-[#64748B] flex items-center gap-2">
                            <span>🩺 {appt.reason || "Consulta Odontológica"}</span>
                            {profileData?.full_name && (
                              <span className="text-slate-400">· Dr(a). {profileData.full_name}</span>
                            )}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                        {patientData?.id && (
                          <Link
                            href={`/patients/${patientData.id}?appointmentId=${appt.id}`}
                            className="text-xs font-extrabold text-white bg-primary hover:bg-primary/90 px-3 py-1.5 rounded-lg transition-all shadow-2xs"
                          >
                            ▶ Atender
                          </Link>
                        )}
                        <Link
                          href={`/appointments/${appt.id}`}
                          className="text-xs font-bold text-[#1E293B] bg-white border border-border hover:border-primary/50 hover:bg-teal-50 px-3 py-1.5 rounded-lg transition-all shadow-2xs"
                        >
                          Ver Detalle
                        </Link>
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </div>

          {/* ── Quick Access Categories Grid ── */}
          <div>
            <h3 className="text-xs font-bold text-[#64748B] uppercase tracking-wider mb-3">
              Módulos del Sistema
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <Link
                href="/patients"
                className="p-4 bg-white rounded-2xl border border-border hover:border-teal-300 hover:shadow-xs transition-all flex items-center gap-3 group"
              >
                <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center border border-teal-100 group-hover:bg-primary group-hover:text-white transition-colors shrink-0">
                  <Users className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#1E293B] group-hover:text-primary transition-colors truncate">
                    Pacientes
                  </p>
                  <p className="text-[10px] text-[#64748B] truncate">Fichas e historial</p>
                </div>
              </Link>

              <Link
                href="/appointments"
                className="p-4 bg-white rounded-2xl border border-border hover:border-blue-300 hover:shadow-xs transition-all flex items-center gap-3 group"
              >
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center border border-blue-100 group-hover:bg-blue-600 group-hover:text-white transition-colors shrink-0">
                  <CalendarDays className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#1E293B] group-hover:text-blue-600 transition-colors truncate">
                    Agenda Citas
                  </p>
                  <p className="text-[10px] text-[#64748B] truncate">Turnos y horarios</p>
                </div>
              </Link>

              {isAdmin && (
                <>
                  <Link
                    href="/finance"
                    className="p-4 bg-white rounded-2xl border border-border hover:border-emerald-300 hover:shadow-xs transition-all flex items-center gap-3 group"
                  >
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center border border-emerald-100 group-hover:bg-emerald-600 group-hover:text-white transition-colors shrink-0">
                      <DollarSign className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#1E293B] group-hover:text-emerald-600 transition-colors truncate">
                        Finanzas
                      </p>
                      <p className="text-[10px] text-[#64748B] truncate">Pagos y cuentas</p>
                    </div>
                  </Link>

                  <Link
                    href="/inventory"
                    className="p-4 bg-white rounded-2xl border border-border hover:border-amber-300 hover:shadow-xs transition-all flex items-center gap-3 group"
                  >
                    <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center border border-amber-100 group-hover:bg-amber-600 group-hover:text-white transition-colors shrink-0">
                      <Package className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#1E293B] group-hover:text-amber-600 transition-colors truncate">
                        Inventario
                      </p>
                      <p className="text-[10px] text-[#64748B] truncate">Stock de insumos</p>
                    </div>
                  </Link>

                  <Link
                    href="/reports"
                    className="p-4 bg-white rounded-2xl border border-border hover:border-violet-300 hover:shadow-xs transition-all flex items-center gap-3 group"
                  >
                    <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-700 flex items-center justify-center border border-violet-100 group-hover:bg-violet-600 group-hover:text-white transition-colors shrink-0">
                      <BarChart3 className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#1E293B] group-hover:text-violet-600 transition-colors truncate">
                        Reportes
                      </p>
                      <p className="text-[10px] text-[#64748B] truncate">Métricas de clínica</p>
                    </div>
                  </Link>

                  <Link
                    href="/communications"
                    className="p-4 bg-white rounded-2xl border border-border hover:border-pink-300 hover:shadow-xs transition-all flex items-center gap-3 group"
                  >
                    <div className="w-10 h-10 rounded-xl bg-pink-50 text-pink-700 flex items-center justify-center border border-pink-100 group-hover:bg-pink-600 group-hover:text-white transition-colors shrink-0">
                      <MessageSquare className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#1E293B] group-hover:text-pink-600 transition-colors truncate">
                        Mensajería
                      </p>
                      <p className="text-[10px] text-[#64748B] truncate">Logs de correos</p>
                    </div>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>

        {/* ── Right Column: Accounts Receivable & Clinical Insights (1 Col) ── */}
        <div className="space-y-4">
          {/* Accounts Receivable Panel */}
          {isAdmin ? (
            <div className="bg-white rounded-2xl border border-border shadow-xs overflow-hidden">
              <div className="px-5 py-4 border-b border-border flex items-center justify-between bg-slate-50/60">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center border border-amber-200">
                    <DollarSign className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-[#1E293B]">Cuentas por Cobrar</h2>
                    <p className="text-[10px] text-[#64748B]">Saldos pendientes de pacientes</p>
                  </div>
                </div>
                <Link
                  href="/finance"
                  className="text-xs font-bold text-primary hover:text-primary/80"
                >
                  Ver todo
                </Link>
              </div>

              <div className="p-4 space-y-3">
                {accountsReceivable.length === 0 ? (
                  <div className="py-6 text-center text-xs text-[#64748B]">
                    <CheckCircle2 className="w-6 h-6 text-emerald-500 mx-auto mb-1.5" />
                    <p className="font-semibold text-[#1E293B]">¡Excelente!</p>
                    <p>No hay saldos pendientes por cobrar en este momento.</p>
                  </div>
                ) : (
                  accountsReceivable.map((item) => (
                    <div
                      key={item.appointmentId}
                      className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2 hover:border-primary/40 transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#1E293B] truncate">
                          {item.patientName}
                        </p>
                        <p className="text-[10px] text-[#64748B] truncate">
                          {item.reason || "Tratamiento"} · Total: {formatCurrency(item.totalAmount)}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-xs font-mono font-extrabold text-amber-700">
                          {formatCurrency(item.pendingBalance)}
                        </p>
                        <Link
                          href={`/appointments/${item.appointmentId}`}
                          className="text-[10px] font-bold text-teal-700 hover:text-teal-900 inline-flex items-center gap-0.5"
                        >
                          Cobrar →
                        </Link>
                      </div>
                    </div>
                  ))
                )}

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs font-bold">
                  <span className="text-[#64748B]">Total pendiente:</span>
                  <span className="text-amber-700 font-mono">
                    {formatCurrency(metrics.totalAccountsReceivable)}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-border p-5 shadow-xs space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center border border-teal-100">
                  <UserCheck className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#1E293B]">Modo Odontólogo Activo</p>
                  <p className="text-[11px] text-[#64748B]">Acceso a pacientes y expedientes</p>
                </div>
              </div>
              <p className="text-xs text-[#64748B] leading-relaxed">
                Recuerda actualizar el estado de las citas a <strong>Completada</strong> una vez finalizada la atención para reflejar el historial clínico del paciente.
              </p>
            </div>
          )}

          {/* Quick System Status Card */}
          <div className="bg-white rounded-2xl border border-border p-4 shadow-xs space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[#1E293B] flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                Estado de la Sucursal
              </span>
              <span className="font-semibold text-teal-700 text-[11px]">En línea</span>
            </div>
            <p className="text-[11px] text-[#64748B] leading-normal">
              Conexión encriptada a base de datos en tiempo real. Sincronización multi-sucursal activa.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
