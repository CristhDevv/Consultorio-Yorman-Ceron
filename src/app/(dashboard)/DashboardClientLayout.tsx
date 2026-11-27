"use client"

import React, { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  LayoutDashboard,
  Users,
  CalendarDays,
  Package,
  DollarSign,
  BarChart3,
  MessageSquare,
  Trash2,
  LogOut,
  Menu,
  X,
  Stethoscope,
  BookOpen,
  Search,
  PlusCircle,
} from "lucide-react"
import { BranchInfo, ALL_BRANCHES_VALUE } from "@/domains/branches/constants"
import { setActiveBranchCookie } from "@/domains/branches/actions"
import { getPatients } from "@/domains/patients/actions"

interface NavItem {
  href: string
  label: string
  icon: React.ComponentType<{ className?: string }>
  roles: string[]
  badge?: string
}

interface NavSection {
  title: string
  items: NavItem[]
}

const NAV_SECTIONS: NavSection[] = [
  {
    title: "Gestión Clínica",
    items: [
      { href: "/", label: "Inicio", icon: LayoutDashboard, roles: ["administrador", "odontologo"] },
      { href: "/patients", label: "Pacientes", icon: Users, roles: ["administrador", "odontologo"] },
      { href: "/appointments", label: "Citas", icon: CalendarDays, roles: ["administrador", "odontologo"] },
    ],
  },
  {
    title: "Administración",
    items: [
      { href: "/finance", label: "Finanzas", icon: DollarSign, roles: ["administrador", "odontologo"] },
      { href: "/inventory", label: "Inventario", icon: Package, roles: ["administrador"] },
      { href: "/staff", label: "Personal", icon: Stethoscope, roles: ["administrador"] },
      { href: "/reports", label: "Reportes", icon: BarChart3, roles: ["administrador"] },
      { href: "/communications", label: "Comunicaciones", icon: MessageSquare, roles: ["administrador"] },
    ],
  },
  {
    title: "Sistema",
    items: [
      { href: "/trash", label: "Papelera", icon: Trash2, roles: ["administrador"] },
      { href: "/tutorials", label: "Tutoriales", icon: BookOpen, roles: ["administrador", "odontologo"] },
    ],
  },
]

interface SidebarProps {
  role: string | undefined
  fullName: string | undefined
  open: boolean
  onClose: () => void
  allowedBranches: BranchInfo[]
  activeBranchId: string | null
  onChangeBranch: (branchId: string) => void
  onOpenSearch: () => void
}

function Sidebar({
  role,
  fullName,
  open,
  onClose,
  allowedBranches,
  activeBranchId,
  onChangeBranch,
  onOpenSearch,
}: SidebarProps) {
  const pathname = usePathname()

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-xs z-30 md:hidden"
          onClick={onClose}
        />
      )}

      <nav className={`sidebar-nav ${open ? "open" : ""}`}>
        {/* Brand Header */}
        <div className="flex items-center gap-3 px-5 py-4 border-b border-[var(--sidebar-border)] bg-white">
          <Link href="/" onClick={onClose} className="flex items-center gap-3 min-w-0 group hover:opacity-95 transition-opacity">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 shadow-xs ring-2 ring-primary/20"
              style={{ background: "linear-gradient(135deg, #00C8B4 0%, #00A896 100%)" }}
            >
              <Stethoscope className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-[#1E293B] truncate leading-tight group-hover:text-primary transition-colors">
                Consultorio
              </p>
              <p className="text-[10px] text-[#64748B] font-semibold tracking-wider uppercase">
                Yorman Cerón
              </p>
            </div>
          </Link>
          <button
            className="ml-auto md:hidden text-[#64748B] hover:text-[#1E293B] p-1 rounded-lg hover:bg-slate-100 transition-colors"
            onClick={onClose}
            aria-label="Cerrar menú"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Search & Primary CTA */}
        <div className="px-4 pt-3 pb-2 space-y-2">
          <Link
            href="/appointments/new"
            onClick={onClose}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 text-xs font-extrabold text-white bg-primary hover:bg-primary/90 rounded-xl shadow-xs transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Agendar Cita Rápida</span>
          </Link>
          <button
            onClick={onOpenSearch}
            type="button"
            className="w-full flex items-center justify-between px-3 py-2 text-xs text-[#64748B] bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl hover:border-primary/50 hover:bg-white hover:text-[#1E293B] transition-all shadow-2xs group cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <Search className="w-3.5 h-3.5 text-[#94A3B8] group-hover:text-primary transition-colors" />
              <span className="font-medium">Buscar o navegar...</span>
            </div>
            <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-mono text-[#94A3B8] bg-white border border-[#E2E8F0] rounded shadow-2xs">
              ⌘K
            </kbd>
          </button>
        </div>

        {/* Branch Selector */}
        <div className="px-4 py-2 border-b border-[var(--sidebar-border)]">
          <label className="text-[10px] font-bold text-[#94A3B8] uppercase tracking-wider block mb-1">
            Sucursal Activa
          </label>
          <select
            value={activeBranchId || ""}
            onChange={(e) => onChangeBranch(e.target.value)}
            className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all cursor-pointer"
          >
            {role === "administrador" && (
              <option value={ALL_BRANCHES_VALUE}>🏢 Todas las sucursales</option>
            )}
            {allowedBranches.map((branch) => (
              <option key={branch.id} value={branch.id}>
                📍 {branch.name}
              </option>
            ))}
            {allowedBranches.length === 0 && (
              <option value="">Sin sucursal asignada</option>
            )}
          </select>
        </div>

        {/* Grouped Navigation */}
        <div className="flex-1 px-3 py-3 overflow-y-auto space-y-4">
          {NAV_SECTIONS.map((section) => {
            const visibleItems = section.items.filter((item) =>
              item.roles.includes(role ?? "")
            )
            if (visibleItems.length === 0) return null

            return (
              <div key={section.title}>
                <p className="text-[10px] font-bold text-[#94A3B8] uppercase tracking-wider px-3 mb-1.5">
                  {section.title}
                </p>
                <div className="space-y-0.5">
                  {visibleItems.map((item) => {
                    const Icon = item.icon
                    const isActive =
                      item.href === "/"
                        ? pathname === "/"
                        : pathname === item.href || pathname.startsWith(item.href + "/")

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={onClose}
                        className={`nav-link flex items-center justify-between ${
                          isActive ? "active" : ""
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Icon className="w-4 h-4 flex-shrink-0" />
                          <span className="truncate">{item.label}</span>
                        </div>
                        {item.badge && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-primary/10 text-primary">
                            {item.badge}
                          </span>
                        )}
                      </Link>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>

        {/* User Footer */}
        <div className="px-4 py-3.5 border-t border-[var(--sidebar-border)] bg-white">
          <div className="flex items-center gap-3 mb-2.5">
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0 shadow-2xs"
              style={{ background: "linear-gradient(135deg, #00C8B4 0%, #00A896 100%)" }}
            >
              {fullName?.charAt(0)?.toUpperCase() ?? "U"}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-[#1E293B] truncate">{fullName?.trim() || "Usuario"}</p>
              <span className="inline-block text-[10px] font-semibold text-teal-700 bg-teal-50 px-1.5 py-0.2 rounded capitalize">
                {role ?? "Usuario"}
              </span>
            </div>
          </div>
          <form action="/api/auth/logout" method="POST">
            <button
              type="submit"
              className="w-full flex items-center justify-center gap-1.5 text-xs font-medium text-[#64748B] hover:text-red-600 hover:bg-red-50 py-1.5 rounded-lg transition-all"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Cerrar Sesión</span>
            </button>
          </form>
        </div>
      </nav>
    </>
  )
}

export default function DashboardClientLayout({
  children,
  role,
  fullName,
  allowedBranches,
  activeBranchId,
  shouldSync,
  branchStatus,
}: {
  children: React.ReactNode
  role: string | undefined
  fullName: string | undefined
  email: string | undefined
  allowedBranches: BranchInfo[]
  activeBranchId: string | null
  shouldSync: boolean
  branchStatus: "success" | "no_branch"
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [patientResults, setPatientResults] = useState<
    Array<{ id: string; full_name: string; document_id: string; phone: string | null }>
  >([])
  const [searchingPatients, setSearchingPatients] = useState(false)
  const router = useRouter()

  useEffect(() => {
    if (shouldSync && activeBranchId) {
      setActiveBranchCookie(activeBranchId)
    }
  }, [shouldSync, activeBranchId])

  // Live patient search inside ⌘K modal
  useEffect(() => {
    const trimmed = searchQuery.trim()
    if (!searchOpen || trimmed.length < 2) {
      return
    }

    let cancelled = false
    const timer = setTimeout(async () => {
      setSearchingPatients(true)
      try {
        const res = await getPatients(trimmed)
        if (!cancelled) {
          setPatientResults(res.slice(0, 5))
        }
      } catch {
        if (!cancelled) {
          setPatientResults([])
        }
      } finally {
        if (!cancelled) {
          setSearchingPatients(false)
        }
      }
    }, 220)

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [searchOpen, searchQuery])

  // Keyboard shortcut ⌘K / Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault()
        setSearchOpen((prev) => !prev)
      } else if (e.key === "Escape") {
        setSearchOpen(false)
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [])

  const handleBranchChange = async (branchId: string) => {
    await setActiveBranchCookie(branchId)
    router.refresh()
  }

  // Quick navigation items for global search dialog (filtered by user role)
  const allLinks = [
    { label: "Panel de Inicio", href: "/", icon: LayoutDashboard, category: "Navegación", roles: ["administrador", "odontologo"] },
    { label: "Directorio de Pacientes", href: "/patients", icon: Users, category: "Navegación", roles: ["administrador", "odontologo"] },
    { label: "Registrar Nuevo Paciente", href: "/patients/new", icon: PlusCircle, category: "Acción Rápida", roles: ["administrador", "odontologo"] },
    { label: "Agenda de Citas", href: "/appointments", icon: CalendarDays, category: "Navegación", roles: ["administrador", "odontologo"] },
    { label: "Agendar Nueva Cita", href: "/appointments/new", icon: PlusCircle, category: "Acción Rápida", roles: ["administrador", "odontologo"] },
    { label: "Panel Financiero y Cobros", href: "/finance", icon: DollarSign, category: "Navegación", roles: ["administrador", "odontologo"] },
    { label: "Catálogo de Inventario", href: "/inventory", icon: Package, category: "Navegación", roles: ["administrador"] },
    { label: "Personal Clínico", href: "/staff", icon: Stethoscope, category: "Navegación", roles: ["administrador"] },
    { label: "Reportes Financieros", href: "/reports", icon: BarChart3, category: "Navegación", roles: ["administrador"] },
    { label: "Historial de Comunicaciones", href: "/communications", icon: MessageSquare, category: "Navegación", roles: ["administrador"] },
    { label: "Papelera de Reciclaje", href: "/trash", icon: Trash2, category: "Sistema", roles: ["administrador"] },
  ]

  const filteredLinks = allLinks.filter(
    (item) =>
      item.roles.includes(role ?? "") &&
      item.label.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="sidebar-layout">
      <Sidebar
        role={role}
        fullName={fullName}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        allowedBranches={allowedBranches}
        activeBranchId={activeBranchId}
        onChangeBranch={handleBranchChange}
        onOpenSearch={() => setSearchOpen(true)}
      />

      <div className="sidebar-content flex flex-col min-h-screen">
        {/* Mobile top bar */}
        <div className="md:hidden flex items-center gap-3 px-4 py-3 bg-white border-b border-[#E2E8F0] sticky top-0 z-20 shadow-2xs">
          <button
            onClick={() => setSidebarOpen(true)}
            className="text-[#64748B] hover:text-[#1E293B] p-1 rounded-lg transition-colors"
            aria-label="Abrir menú"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex-1 flex items-center justify-between gap-3">
            <Link href="/" className="flex items-center gap-2">
              <div
                className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ background: "linear-gradient(135deg, #00C8B4 0%, #00A896 100%)" }}
              >
                <Stethoscope className="w-4 h-4 text-white" />
              </div>
              <span className="text-sm font-bold text-[#1E293B]">Consultorio</span>
            </Link>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setSearchOpen(true)}
                className="p-1.5 text-[#64748B] hover:text-[#1E293B] bg-slate-50 border border-slate-200 rounded-lg"
                aria-label="Buscar"
              >
                <Search className="w-4 h-4" />
              </button>
              <select
                value={activeBranchId || ""}
                onChange={(e) => handleBranchChange(e.target.value)}
                className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-2 py-1 text-xs font-semibold text-[#1E293B] max-w-[130px] focus:outline-none cursor-pointer truncate"
              >
                {role === "administrador" && (
                  <option value={ALL_BRANCHES_VALUE}>Todas</option>
                )}
                {allowedBranches.map((branch) => (
                  <option key={branch.id} value={branch.id}>
                    {branch.name}
                  </option>
                ))}
                {allowedBranches.length === 0 && (
                  <option value="">Sin sucursal</option>
                )}
              </select>
            </div>
          </div>
        </div>

        {/* Global Search Dialog Modal */}
        {searchOpen && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-start justify-center pt-20 p-4">
            <div className="bg-white rounded-2xl border border-border shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in-0 zoom-in-95 duration-150">
              <div className="p-3 border-b border-border flex items-center gap-3">
                <Search className="w-5 h-5 text-primary ml-2 shrink-0" />
                <input
                  type="text"
                  autoFocus
                  placeholder="¿A dónde deseas ir o qué deseas hacer?..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-transparent border-0 text-sm font-medium text-[#1E293B] focus:outline-none placeholder:text-[#94A3B8]"
                />
                <button
                  onClick={() => setSearchOpen(false)}
                  className="text-xs text-[#94A3B8] hover:text-[#1E293B] px-2 py-1 bg-slate-100 rounded-md font-mono"
                >
                  ESC
                </button>
              </div>

              <div className="max-h-96 overflow-y-auto p-2 space-y-3">
                {/* Resultados de Pacientes en Vivo */}
                {searchQuery.trim().length >= 2 && (
                  <div className="space-y-1">
                    <p className="px-3 pt-1 text-[10px] font-bold uppercase tracking-wider text-[#94A3B8]">
                      Pacientes ({searchingPatients ? "buscando..." : patientResults.length})
                    </p>
                    {!searchingPatients && patientResults.length === 0 ? (
                      <p className="px-3 py-2 text-xs text-[#94A3B8]">
                        Sin pacientes que coincidan con &quot;{searchQuery.trim()}&quot;.
                      </p>
                    ) : (
                      patientResults.map((p) => (
                        <div
                          key={p.id}
                          className="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-teal-50/60 transition-colors"
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setSearchOpen(false)
                              router.push(`/patients/${p.id}`)
                            }}
                            className="flex items-center gap-3 text-left flex-1 min-w-0 cursor-pointer"
                          >
                            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center border border-emerald-200 shrink-0 font-bold text-xs">
                              {p.full_name.charAt(0).toUpperCase()}
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-[#1E293B] truncate">
                                {p.full_name}
                              </p>
                              <p className="text-[10px] text-[#64748B] font-mono truncate">
                                Doc: {p.document_id} {p.phone ? `· Tel: ${p.phone}` : ""}
                              </p>
                            </div>
                          </button>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                setSearchOpen(false)
                                router.push(`/appointments/new?patientId=${p.id}`)
                              }}
                              className="text-[10px] font-bold text-teal-700 bg-teal-50 hover:bg-teal-100 border border-teal-200 px-2 py-1 rounded-lg cursor-pointer"
                            >
                              + Cita
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setSearchOpen(false)
                                router.push(`/patients/${p.id}`)
                              }}
                              className="text-[10px] font-mono text-[#64748B] hover:text-primary px-1.5 py-1 cursor-pointer"
                            >
                              Ficha →
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {/* Accesos y Navegación */}
                {filteredLinks.length === 0 && searchQuery.trim().length < 2 ? (
                  <div className="py-8 text-center text-xs text-[#94A3B8]">
                    No se encontraron accesos que coincidan con la búsqueda.
                  </div>
                ) : filteredLinks.length > 0 ? (
                  <div className="space-y-1">
                    <p className="px-3 pt-1 text-[10px] font-bold uppercase tracking-wider text-[#94A3B8]">
                      Módulos y Acciones Rápidas
                    </p>
                    {filteredLinks.map((item) => {
                      const Icon = item.icon
                      return (
                        <button
                          key={item.href}
                          onClick={() => {
                            setSearchOpen(false)
                            router.push(item.href)
                          }}
                          className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left hover:bg-slate-50 transition-colors group cursor-pointer"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center border border-teal-100 group-hover:bg-primary group-hover:text-white transition-colors">
                              <Icon className="w-4 h-4" />
                            </div>
                            <div>
                              <p className="text-xs font-bold text-[#1E293B] group-hover:text-primary transition-colors">
                                {item.label}
                              </p>
                              <p className="text-[10px] text-[#94A3B8]">{item.category}</p>
                            </div>
                          </div>
                          <span className="text-[10px] font-mono text-[#94A3B8] group-hover:text-primary">
                            Ir →
                          </span>
                        </button>
                      )
                    })}
                  </div>
                ) : null}
              </div>

              <div className="px-4 py-2 bg-slate-50 border-t border-border flex items-center justify-between text-[11px] text-[#94A3B8]">
                <span>Navegación inteligente con ⌘K</span>
                <span className="font-semibold text-primary">Consultorio Odontológico</span>
              </div>
            </div>
          </div>
        )}

        {/* Restricted Branch View or Main Content */}
        {branchStatus === "no_branch" && role !== "paciente" ? (
          <div className="p-6 md:p-8 flex flex-col items-center justify-center min-h-[60vh] text-center">
            <div className="max-w-md bg-white border border-red-100 rounded-2xl p-6 shadow-sm">
              <h2 className="text-base font-bold text-red-600 mb-2">Acceso Restringido</h2>
              <p className="text-sm text-[#64748B]">
                Su usuario no tiene ninguna sucursal activa asignada en el sistema. Comuníquese con el administrador para autorizar su acceso a una sucursal.
              </p>
            </div>
          </div>
        ) : (
          <main className="p-4 sm:p-6 md:p-8 flex-1">
            {children}
          </main>
        )}
      </div>
    </div>
  )
}
