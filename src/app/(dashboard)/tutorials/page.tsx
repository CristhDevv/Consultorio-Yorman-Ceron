"use client"

import React, { useState } from "react"
import Link from "next/link"
import {
  BookOpen,
  Users,
  CalendarDays,
  DollarSign,
  Package,
  Stethoscope,
  Building2,
  ChevronDown,
  ChevronUp,
  FileText,
  Lightbulb,
  Sparkles,
  ArrowRight,
} from "lucide-react"

interface SimpleGuide {
  id: string
  title: string
  desc: string
  icon: React.ComponentType<{ className?: string }>
  link: string
  linkText: string
  steps: string[]
  proTip: string
}

const GUIDES: SimpleGuide[] = [
  {
    id: "sucursales",
    title: "Seleccionar Sucursal",
    desc: "Cómo cambiar de sede física para ver y registrar datos del consultorio.",
    icon: Building2,
    link: "/",
    linkText: "Ir a Inicio",
    steps: [
      "Busca el selector en la barra lateral izquierda (abajo del logo).",
      "Elige la sede en la que estás trabajando (ej: Sede Principal).",
      "El sistema se actualizará al instante mostrando solo la información de esa sucursal.",
    ],
    proTip: "Si eres Administrador y eliges 'Todas las sucursales', podrás ver las métricas globales pero no crear registros nuevos.",
  },
  {
    id: "pacientes",
    title: "Registrar Pacientes",
    desc: "Crea la ficha del paciente y registra alergias o antecedentes clínicos.",
    icon: Users,
    link: "/patients",
    linkText: "Ir a Pacientes",
    steps: [
      "Haz clic en el botón '+ Nuevo Paciente' dentro de la sección de Pacientes.",
      "Rellena sus datos básicos (Cédula, Nombre y Teléfono).",
      "Si tiene alergias o enfermedades, escríbelas para activar el indicador visual de advertencia.",
    ],
    proTip: "Subir radiografías o consentimientos en PDF es tan fácil como arrastrar el archivo dentro de la ficha del paciente.",
  },
  {
    id: "odontograma",
    title: "Usar el Odontograma",
    desc: "Registra caries, restauraciones y tratamientos pieza por pieza en el mapa dental.",
    icon: FileText,
    link: "/patients",
    linkText: "Ir a Pacientes",
    steps: [
      "Abre la ficha del paciente y desplázate hasta el gráfico de dientes interactivo.",
      "Haz clic en un diente para marcar estados de pieza completa (ej: ausente, corona).",
      "Haz clic en una de las caras del diente para marcar caries (rojo) o resinas (azul).",
    ],
    proTip: "Guarda el odontograma para que quede registrado en el historial de evolución del paciente.",
  },
  {
    id: "citas",
    title: "Agendar Citas",
    desc: "Reserva turnos evitando cruces de horarios y enviando correos automáticos.",
    icon: CalendarDays,
    link: "/appointments",
    linkText: "Ir a Citas",
    steps: [
      "Ve a 'Citas' y haz clic en '+ Nueva Cita'.",
      "Busca al paciente por nombre o cédula y selecciona el odontólogo tratante.",
      "Elige una fecha y selecciona uno de los horarios libres calculados por el sistema.",
    ],
    proTip: "Si el paciente es nuevo, no tienes que salir del formulario: puedes registrarlo en el momento usando el botón '+ Crear Paciente Rápido' arriba de la selección de paciente.",
  },
  {
    id: "finanzas",
    title: "Registrar Pagos y Cobros",
    desc: "Ingresa cobros, abonos y controla los saldos pendientes de tratamientos.",
    icon: DollarSign,
    link: "/finance",
    linkText: "Ir a Finanzas",
    steps: [
      "Al crear la cita, define el valor total del tratamiento.",
      "Cuando el paciente abone, haz clic en 'Registrar Pago' e ingresa el monto pagado.",
      "El sistema calcula el saldo pendiente y lo suma a las cuentas por cobrar automáticamente.",
    ],
    proTip: "Si buscas a un paciente sin transacciones en Finanzas, aparecerá un botón de atajo rápido para agendarle su primer tratamiento.",
  },
  {
    id: "inventario",
    title: "Controlar Inventario",
    desc: "Registra entradas de insumos y activa alertas cuando el stock esté bajo.",
    icon: Package,
    link: "/inventory",
    linkText: "Ir a Inventario",
    steps: [
      "Registra tus productos (guantes, resinas, jeringas) indicando su stock mínimo de seguridad.",
      "Usa 'Registrar Movimiento' para sumar unidades (Entrada) o restar unidades (Salida).",
      "Si el stock cae por debajo del mínimo, verás una alerta destacado en naranja.",
    ],
    proTip: "Si un insumo no está en el catálogo al hacer un movimiento, usa el enlace '+ Nuevo Insumo / Producto' al lado de la etiqueta para ir directo a crearlo.",
  },
]

const FAQS = [
  {
    q: "¿Cómo recupero un archivo o radiografía eliminada por error?",
    a: "Los documentos o imágenes borrados van directamente a la 'Papelera' en el menú lateral. Solo debes entrar allí y hacer clic en 'Restaurar'.",
  },
  {
    q: "¿Por qué no me aparecen horas disponibles para un odontólogo?",
    a: "Comprueba que la sucursal activa en el menú lateral sea la misma sucursal en la que el odontólogo tiene permisos para atender.",
  },
  {
    q: "¿Cómo vinculo a un doctor a una nueva sede?",
    a: "Ve a la sección 'Personal', edita el perfil del odontólogo y marca las casillas de las sedes autorizadas.",
  },
]

export default function TutorialsPage() {
  const [selectedGuideId, setSelectedGuideId] = useState("sucursales")
  const [openFaq, setOpenFaq] = useState<number | null>(null)

  const activeGuide = GUIDES.find((g) => g.id === selectedGuideId) || GUIDES[0]
  const ActiveIcon = activeGuide.icon

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      {/* ─── Header Principal Amigable ─── */}
      <div className="text-center space-y-2 py-4">
        <div className="inline-flex items-center gap-1 bg-teal-50 border border-teal-200 text-teal-700 px-3 py-1 rounded-full text-xs font-bold">
          <Sparkles className="w-3.5 h-3.5 text-teal-600" />
          <span>Ayuda & Tutoriales sencillos</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1E293B]">
          ¿Cómo deseas que te ayudemos hoy?
        </h1>
        <p className="text-xs text-[#64748B] max-w-lg mx-auto">
          Selecciona un tema para ver el paso a paso detallado y aprender a usar el sistema fácilmente.
        </p>
      </div>

      {/* ─── Botones de Categorías (Sin scroll horizontal - Grid adaptable) ─── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
        {GUIDES.map((guide) => {
          const Icon = guide.icon
          const isSelected = selectedGuideId === guide.id
          return (
            <button
              key={guide.id}
              onClick={() => setSelectedGuideId(guide.id)}
              className={`p-3 rounded-xl border text-center transition-all duration-150 flex flex-col items-center justify-center gap-1.5 cursor-pointer ${
                isSelected
                  ? "bg-primary border-primary text-white shadow-sm scale-102 font-bold"
                  : "bg-white border-[#E2E8F0] hover:border-primary/50 text-[#64748B] hover:text-[#1E293B]"
              }`}
            >
              <Icon className="w-5 h-5 shrink-0" />
              <span className="text-[10px] sm:text-xs leading-tight truncate w-full">
                {guide.title.split(". ")[1] || guide.title}
              </span>
            </button>
          )
        })}
      </div>

      {/* ─── Guía Seleccionada (Un solo bloque visual y limpio) ─── */}
      <div className="bg-white rounded-2xl border border-border shadow-xs overflow-hidden animate-in fade-in-50 duration-150">
        <div className="p-5 sm:p-6 border-b border-border bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-200 text-teal-700 flex items-center justify-center shrink-0">
              <ActiveIcon className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-[#1E293B]">
                {activeGuide.title}
              </h2>
              <p className="text-xs text-[#64748B]">{activeGuide.desc}</p>
            </div>
          </div>

          <Link
            href={activeGuide.link}
            className="text-xs font-bold text-primary hover:text-primary/80 inline-flex items-center gap-1.5 shrink-0 self-start sm:self-center"
          >
            <span>Probar ahora</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="p-5 sm:p-6 space-y-6">
          {/* Steps */}
          <div className="space-y-4">
            {activeGuide.steps.map((step, idx) => (
              <div key={idx} className="flex items-start gap-3">
                <span className="w-5 h-5 rounded-full bg-teal-50 border border-teal-200 text-teal-700 text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5 font-mono">
                  {idx + 1}
                </span>
                <p className="text-xs text-[#1E293B] font-medium leading-relaxed">
                  {step}
                </p>
              </div>
            ))}
          </div>

          {/* Tip Card */}
          <div className="p-4 rounded-xl bg-teal-50/60 border border-teal-200 flex items-start gap-2.5">
            <Lightbulb className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
            <p className="text-xs text-teal-900 leading-normal">
              <strong>Consejo útil:</strong> {activeGuide.proTip}
            </p>
          </div>
        </div>
      </div>

      {/* ─── Preguntas Frecuentes Simples ─── */}
      <div className="bg-white rounded-2xl border border-border p-5 shadow-xs space-y-3">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-[#64748B]" />
          <h3 className="text-xs font-bold text-[#64748B] uppercase tracking-wider">
            Preguntas Frecuentes
          </h3>
        </div>

        <div className="divide-y divide-border/60">
          {FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx
            return (
              <div key={idx} className="py-3">
                <button
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full text-left flex items-center justify-between gap-3 text-xs font-bold text-[#1E293B] hover:text-primary transition-colors cursor-pointer"
                >
                  <span>{faq.q}</span>
                  <div className="p-0.5 rounded-md bg-slate-100 text-[#64748B] shrink-0">
                    {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </div>
                </button>
                {isOpen && (
                  <p className="text-xs text-[#64748B] leading-relaxed mt-2 pl-1 animate-in fade-in-50 duration-150">
                    {faq.a}
                  </p>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
