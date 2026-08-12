"use client"

import React, { useState, useMemo } from "react"
import Link from "next/link"
import {
  BookOpen,
  Search,
  Users,
  CalendarDays,
  DollarSign,
  Package,
  Stethoscope,
  BarChart3,
  MessageSquare,
  Trash2,
  Sparkles,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  ShieldCheck,
  Zap,
  ArrowRight,
  Lightbulb,
  AlertTriangle,
  FileText,
  CreditCard,
  Building2,
  Clock,
  Layers,
  CheckSquare,
  ExternalLink,
} from "lucide-react"

interface ModuleGuide {
  id: string
  category: string
  title: string
  tagline: string
  icon: React.ComponentType<{ className?: string }>
  badgeColor: string
  difficulty: "Básico" | "Intermedio" | "Avanzado"
  duration: string
  summary: string
  steps: {
    number: number
    title: string
    description: string
    highlight?: string
  }[]
  proTips: string[]
  commonMistakes?: string[]
  directLink?: string
  linkText?: string
}

const MODULE_GUIDES: ModuleGuide[] = [
  {
    id: "inicio-sedes",
    category: "Primeros Pasos",
    title: "1. Acceso y Gestión Multi-Sede",
    tagline: "Aprende a navegar el sistema y alternar entre sucursales físicas",
    icon: Building2,
    badgeColor: "bg-teal-50 text-teal-700 border-teal-200",
    difficulty: "Básico",
    duration: "3 min",
    summary:
      "El sistema permite administrar múltiples consultorios físicos desde una sola cuenta. La sucursal activa seleccionada filtra automáticamente todos los pacientes, citas, cobros e inventarios.",
    steps: [
      {
        number: 1,
        title: "Identificar la Sucursal Activa",
        description:
          "En la barra lateral izquierda (debajo del logo), encontrarás el selector desplegable 'Sucursal Activa'.",
        highlight: "Elige la sede en la que estás atendiendo o gestionando actualmente.",
      },
      {
        number: 2,
        title: "Modo 'Todas las Sucursales' (Solo Administrador)",
        description:
          "Como Administrador puedes seleccionar 'Todas las sucursales' para ver métricas consolidadas del negocio en Inicio y Finanzas.",
        highlight: "Para crear nuevas citas o movimientos de inventario, selecciona siempre una sucursal específica.",
      },
      {
        number: 3,
        title: "Buscador Global Rápido (⌘K / Ctrl+K)",
        description:
          "Presiona ⌘K (Mac) o Ctrl+K (Windows) en cualquier pantalla para abrir el buscador inteligente y saltar a cualquier módulo o acción con el teclado.",
      },
    ],
    proTips: [
      "Al cambiar de sucursal, la pantalla se sincroniza instantáneamente sin necesidad de cerrar sesión.",
      "Los odontólogos solo pueden ver y operar en las sucursales a las que el Administrador les ha otorgado permiso.",
    ],
    commonMistakes: [
      "Intentar agendar una cita estando en 'Todas las sucursales': debes elegir la sede física exacta donde ocurrirá la atención.",
    ],
    directLink: "/",
    linkText: "Ir al Panel de Inicio",
  },
  {
    id: "pacientes-expediente",
    category: "Gestión Clínica",
    title: "2. Pacientes, Historia Médica y Archivos",
    tagline: "Crea expedientes completos, alertas médicas y sube radiografías",
    icon: Users,
    badgeColor: "bg-blue-50 text-blue-700 border-blue-200",
    difficulty: "Básico",
    duration: "4 min",
    summary:
      "El expediente clínico centraliza los datos personales, alertas médicas críticas (alergias/enfermedades), consentimientos en PDF, radiografías y el extracto de cuenta del paciente.",
    steps: [
      {
        number: 1,
        title: "Registrar un Nuevo Paciente",
        description:
          "Ve a 'Pacientes' > 'Nuevo Paciente'. Completa los campos obligatorios: Cédula/Documento, Nombre Completo, Teléfono y Fecha de Nacimiento.",
      },
      {
        number: 2,
        title: "Registrar Alertas Médicas Críticas",
        description:
          "Si el paciente es alérgico a medicamentos (ej: Penicilina, Látex) o tiene enfermedades (ej: Diabetes, Hipertensión), regístralas en su campo correspondiente. El sistema colocará un distintivo rojo de advertencia visible en toda su ficha.",
        highlight: "Esta alerta previene complicaciones médicas en procedimientos quirúrgicos.",
      },
      {
        number: 3,
        title: "Subir Radiografías y Documentos Clínicos",
        description:
          "Dentro de la ficha del paciente, arrastra radiografías en 'Imágenes Clínicas' (JPG/PNG) o consentimientos firmados en 'Documentos' (PDF). Tamaño máximo: 5MB por archivo.",
      },
    ],
    proTips: [
      "Puedes buscar pacientes en la tabla no solo por nombre, sino también por número de cédula o teléfono.",
      "Usa el botón de filtro 'Con Alertas Médicas' en la tabla de pacientes para priorizar pacientes de cuidado especial.",
    ],
    commonMistakes: [
      "Subir archivos ejecutables (.exe, .bat): el sistema los bloquea automáticamente por seguridad clínica.",
    ],
    directLink: "/patients",
    linkText: "Ir a Directorio de Pacientes",
  },
  {
    id: "odontograma-digital",
    category: "Gestión Clínica",
    title: "3. El Odontograma Digital Interactivo",
    tagline: "Diagnóstico dental pieza por pieza con esquema gráfico interactivo",
    icon: FileText,
    badgeColor: "bg-indigo-50 text-indigo-700 border-indigo-200",
    difficulty: "Intermedio",
    duration: "5 min",
    summary:
      "Herramienta visual que reproduce la arcada superior e inferior. Permite marcar diagnósticos por diente completo o por caras anatómicas individuales (Vestibular, Lingual, Oclusal, Mesial, Distal).",
    steps: [
      {
        number: 1,
        title: "Abrir el Odontograma del Paciente",
        description:
          "Ingresa al detalle de cualquier paciente y haz scroll hasta la sección del gráfico dental interactivo.",
      },
      {
        number: 2,
        title: "Afección en Diente Completo",
        description:
          "Haz clic en el número o centro del diente. Si la condición afecta a toda la pieza (ej: 'Corona', 'Ausente / Extraído', 'Endodoncia', 'Sano'), selecciónala en el panel inferior.",
      },
      {
        number: 3,
        title: "Diagnóstico por Cara Específica",
        description:
          "Si se trata de una caries o resina en una cara puntual, haz clic sobre la cara geométrica del diente (ej: cara Oclusal) y asígnale su estado ('Caries' en rojo o 'Restauración' en azul).",
      },
      {
        number: 4,
        title: "Añadir Observaciones y Guardar",
        description:
          "Escribe notas clínicas opcionales para la pieza y haz clic en 'Guardar Registro'. El gráfico se actualiza en tiempo real.",
      },
    ],
    proTips: [
      "Los colores del odontograma siguen la norma clínica internacional: Rojo para patología/caries activa y Azul para tratamientos realizados.",
      "El historial de evoluciones del odontograma queda fechado para auditorías forenses y seguimiento de tratamientos.",
    ],
    directLink: "/patients",
    linkText: "Ver Odontogramas en Pacientes",
  },
  {
    id: "agenda-citas",
    category: "Agenda y Turnos",
    title: "4. Agenda de Citas y Prevención de Cruces",
    tagline: "Reserva turnos con cálculo inteligente de disponibilidad y correos automáticos",
    icon: CalendarDays,
    badgeColor: "bg-emerald-50 text-emerald-700 border-emerald-200",
    difficulty: "Básico",
    duration: "4 min",
    summary:
      "La agenda calcula automáticamente los bloques libres de cada odontólogo, evitando cruces de horarios mediante reglas estrictas en la base de datos.",
    steps: [
      {
        number: 1,
        title: "Iniciar Agendamiento",
        description:
          "Haz clic en 'Agendar Cita' desde el Inicio o ve a 'Citas' > '+ Nueva Cita'.",
      },
      {
        number: 2,
        title: "Seleccionar Paciente y Odontólogo",
        description:
          "Busca al paciente por nombre o cédula. Luego selecciona el odontólogo tratante y la fecha deseada.",
      },
      {
        number: 3,
        title: "Elegir Horario Disponible",
        description:
          "El sistema cargará dinámicamente los bloques horarios disponibles. Los horarios ya reservados se ocultan automáticamente.",
        highlight: "El sistema añade un buffer de seguridad para limpieza entre pacientes.",
      },
      {
        number: 4,
        title: "Estados y Confirmación por Correo",
        description:
          "Al crear o cambiar una cita a estado 'Confirmada', el sistema enviará automáticamente un correo electrónico formal con la fecha y hora al paciente.",
      },
    ],
    proTips: [
      "Cuando termine la atención, cambia el estado de la cita a 'Completada' para que aparezca lista para cobro.",
      "Si el paciente cancela, márcala como 'Cancelada': el bloque horario quedará libre inmediatamente para otro paciente.",
    ],
    commonMistakes: [
      "Si no aparecen horarios para un odontólogo, verifica que esté seleccionado en la sucursal donde tiene permisos asignados.",
    ],
    directLink: "/appointments",
    linkText: "Ir a la Agenda de Citas",
  },
  {
    id: "finanzas-cobros",
    category: "Finanzas",
    title: "5. Finanzas, Cobros y Cuentas por Cobrar",
    tagline: "Registra abonos, controla saldos pendientes y genera extractos",
    icon: DollarSign,
    badgeColor: "bg-amber-50 text-amber-700 border-amber-200",
    difficulty: "Intermedio",
    duration: "5 min",
    summary:
      "Lleva el control de cada peso que entra y sale de la clínica. Los saldos pendientes de tratamientos se calculan solos y puedes registrar pagos parciales o totales con trazabilidad contable.",
    steps: [
      {
        number: 1,
        title: "Definir Valor del Tratamiento en la Cita",
        description:
          "Al crear o editar una cita, define el campo 'Monto Total' del tratamiento (ej: $150.000 COP).",
      },
      {
        number: 2,
        title: "Registrar Pagos y Abonos",
        description:
          "Desde 'Finanzas' o desde el detalle de la cita, haz clic en 'Registrar Pago'. Ingresa el monto abonado por el paciente y el concepto.",
      },
      {
        number: 3,
        title: "Monitorear Cuentas por Cobrar",
        description:
          "En la pestaña 'Cartera' de Finanzas verás la lista de todos los pacientes con saldo pendiente, cuánto deben y hace cuánto tiempo.",
        highlight: "El saldo pendiente se actualiza en automático restando los abonos registrados.",
      },
      {
        number: 4,
        title: "Reversiones Seguras de Pagos",
        description:
          "Si hubo una devolución o error en digitación, registra una 'Reversión' indicando el ID del pago original para no alterar el historial contable.",
      },
    ],
    proTips: [
      "En la pestaña 'Historial por Paciente' puedes consultar el extracto de cuenta individual de cualquier paciente en segundos.",
      "El gráfico de Estado de Resultados compara tus ingresos por citas contra tus gastos en compras de inventario.",
    ],
    directLink: "/finance",
    linkText: "Ir al Panel Financiero",
  },
  {
    id: "inventario-stock",
    category: "Suministros",
    title: "6. Inventario, Compras y Alertas de Stock",
    tagline: "Administra insumos odontológicos, entradas por compra y consumo clínico",
    icon: Package,
    badgeColor: "bg-violet-50 text-violet-700 border-violet-200",
    difficulty: "Básico",
    duration: "4 min",
    summary:
      "Controla existencias de materiales odontológicos (resinas, guantes, agujas, anestésicos). El sistema te avisa proactivamente cuando un material está por agotarse.",
    steps: [
      {
        number: 1,
        title: "Registrar Insumos en el Catálogo",
        description:
          "En 'Inventario' utiliza el formulario 'Registrar Producto'. Define el nombre, unidad de medida (caja, tubo, unidad), costo de compra y 'Stock Mínimo'.",
      },
      {
        number: 2,
        title: "Configurar el Stock Mínimo de Seguridad",
        description:
          "El 'Stock Mínimo' es la cantidad de reserva. Si tienes menos de esa cantidad, el producto se resaltará en color ámbar y aparecerá en las alertas de Inicio.",
      },
      {
        number: 3,
        title: "Registrar Movimientos (Entradas y Salidas)",
        description:
          "Usa 'Registrar Movimiento' para sumar stock cuando compres suministros (Entrada) o restar cuando se consuman en clínica (Salida).",
      },
    ],
    proTips: [
      "El valor total en bodega se calcula multiplicando el costo unitario por las unidades en existencia.",
      "Los productos con bajo stock se ordenan automáticamente en la parte superior para facilitar los pedidos a proveedores.",
    ],
    directLink: "/inventory",
    linkText: "Ir a Gestión de Inventario",
  },
  {
    id: "personal-roles",
    category: "Administración",
    title: "7. Personal Clínico y Asignación de Sedes",
    tagline: "Crea cuentas para doctores y asígnalos a sus sucursales correspondientes",
    icon: Stethoscope,
    badgeColor: "bg-teal-50 text-teal-700 border-teal-200",
    difficulty: "Intermedio",
    duration: "3 min",
    summary:
      "Administra a los profesionales de la clínica. Cada odontólogo puede estar habilitado para atender en una o varias sucursales.",
    steps: [
      {
        number: 1,
        title: "Ver el Equipo Clínico",
        description:
          "En la sección 'Personal' verás la lista de odontólogos y administradores activos con sus datos de contacto.",
      },
      {
        number: 2,
        title: "Asignar Sucursales a un Doctor",
        description:
          "Al crear o editar a un odontólogo, marca las casillas de las sucursales donde atenderá (ej: Sucursal Principal y Sucursal Norte).",
        highlight: "El doctor solo podrá ver pacientes y recibir citas en las sedes que tenga autorizadas.",
      },
    ],
    proTips: [
      "El rol 'Administrador' tiene acceso total a todos los módulos y sedes. El rol 'Odontólogo' solo accede a Inicio, Pacientes, Citas y Finanzas de sus pacientes.",
    ],
    directLink: "/staff",
    linkText: "Ir a Personal Clínico",
  },
  {
    id: "reportes-comunicaciones",
    category: "Administración",
    title: "8. Reportes y Auditoría de Comunicaciones",
    tagline: "Analiza el rendimiento del consultorio y revisa el envío de notificaciones",
    icon: BarChart3,
    badgeColor: "bg-pink-50 text-pink-700 border-pink-200",
    difficulty: "Avanzado",
    duration: "3 min",
    summary:
      "Herramientas de supervisión ejecutiva para auditar ingresos consolidados y asegurar que ningún correo a pacientes falle.",
    steps: [
      {
        number: 1,
        title: "Generar Reportes Financieros",
        description:
          "En 'Reportes', selecciona un rango de fechas (Desde - Hasta) y haz clic en 'Generar Reporte'.",
      },
      {
        number: 2,
        title: "Desglose por Odontólogo y Tratamiento",
        description:
          "Revisa cuánto recaudó cada doctor y qué procedimientos generaron mayor ingreso neto en el período.",
      },
      {
        number: 3,
        title: "Auditoría de Comunicaciones",
        description:
          "En 'Comunicaciones', verifica la lista de correos enviados, la fecha/hora exacta y su estado ('Enviado', 'Fallido' o 'En espera').",
      },
    ],
    proTips: [
      "Si un correo figura como 'Fallido', verifica que el email del paciente esté bien escrito en su ficha médica.",
    ],
    directLink: "/reports",
    linkText: "Ir a Reportes Financieros",
  },
  {
    id: "papelera-recuperacion",
    category: "Seguridad",
    title: "9. Papelera de Reciclaje y Seguridad",
    tagline: "Recupera documentos y radiografías borrados por error con un solo clic",
    icon: Trash2,
    badgeColor: "bg-rose-50 text-rose-700 border-rose-200",
    difficulty: "Básico",
    duration: "2 min",
    summary:
      "El sistema utiliza borrado suave (soft-delete). Cuando eliminas una imagen o consentimiento, nunca se destruye permanentemente: va a la Papelera de reciclaje.",
    steps: [
      {
        number: 1,
        title: "Acceder a la Papelera",
        description:
          "En el menú lateral bajo la sección 'Sistema', haz clic en 'Papelera'.",
      },
      {
        number: 2,
        title: "Restaurar un Elemento",
        description:
          "Busca el documento o radiografía eliminada y haz clic en 'Restaurar'. El archivo volverá inmediatamente a la ficha del paciente correspondiente.",
      },
    ],
    proTips: [
      "Solo los administradores pueden ver y restaurar elementos de la papelera, garantizando la custodia legal de la información.",
    ],
    directLink: "/trash",
    linkText: "Ir a la Papelera",
  },
]

const QUICK_CHECKLIST = [
  { id: "c1", text: "Verifica tu sucursal activa en la barra lateral antes de registrar datos.", done: true },
  { id: "c2", text: "Registra los datos completos de tus pacientes con número de cédula y teléfono.", done: true },
  { id: "c3", text: "Marca las alergias en la ficha para que se activen las alertas visuales.", done: true },
  { id: "c4", text: "Ingresa el valor del tratamiento en la cita para habilitar el control de cobros.", done: true },
  { id: "c5", text: "Configura el Stock Mínimo de tus insumos para recibir avisos automáticos de compra.", done: true },
  { id: "c6", text: "Usa ⌘K (Ctrl+K) para moverte a cualquier parte del sistema en un segundo.", done: true },
]

const FAQS = [
  {
    q: "¿Por qué no me aparecen horas disponibles al agendar una cita?",
    a: "Existen tres causas comunes: (1) El odontólogo ya tiene una cita reservada a esa hora. (2) La fecha elegida cae en un día no laborable. (3) No has seleccionado la sucursal donde ese doctor tiene permisos para atender.",
  },
  {
    q: "¿Cómo sabe el sistema si un paciente me debe dinero de un tratamiento?",
    a: "Al agendar la cita defines el valor total del procedimiento (ej: $200.000). Cada vez que registras un abono (ej: $100.000), el sistema calcula la diferencia automáticamente y coloca al paciente en la lista de Cuentas por Cobrar con un saldo pendiente de $100.000.",
  },
  {
    q: "¿Qué ocurre si elimino una radiografía o documento de un paciente por error?",
    a: "No se pierde. El sistema lo envía a la sección 'Papelera' en el menú lateral. Como Administrador, puedes entrar a la papelera y hacer clic en 'Restaurar' para devolverlo a la ficha del paciente.",
  },
  {
    q: "¿El paciente recibe un correo cuando le agendo o confirmo su cita?",
    a: "Sí. Si registraste el correo electrónico del paciente, al guardar la cita en estado 'Confirmada', el sistema le envía automáticamente un correo formal con la fecha, hora, sucursal y nombre del odontólogo.",
  },
  {
    q: "¿Cómo asigno a un odontólogo para que pueda atender en dos sucursales distintas?",
    a: "Ve a 'Personal' en el menú lateral, haz clic en 'Editar' sobre el perfil del doctor y marca las casillas de todas las sucursales donde laborará. Al guardar, podrá seleccionar cualquiera de esas sedes.",
  },
]

export default function TutorialsPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [expandedModule, setExpandedModule] = useState<string | null>("inicio-sedes")
  const [openFaq, setOpenFaq] = useState<number | null>(null)

  const categories = [
    { id: "all", label: "Todos los Temas" },
    { id: "Primeros Pasos", label: "Primeros Pasos" },
    { id: "Gestión Clínica", label: "Clínica & Pacientes" },
    { id: "Agenda y Turnos", label: "Agenda de Citas" },
    { id: "Finanzas", label: "Finanzas & Cobros" },
    { id: "Suministros", label: "Inventario" },
    { id: "Administración", label: "Personal & Reportes" },
    { id: "Seguridad", label: "Papelera & Seguridad" },
  ]

  const filteredGuides = useMemo(() => {
    const q = searchQuery.toLowerCase().trim()
    return MODULE_GUIDES.filter((guide) => {
      const matchesCategory =
        selectedCategory === "all" || guide.category === selectedCategory

      if (!matchesCategory) return false

      if (!q) return true

      const inTitle = guide.title.toLowerCase().includes(q)
      const inSummary = guide.summary.toLowerCase().includes(q)
      const inSteps = guide.steps.some(
        (s) => s.title.toLowerCase().includes(q) || s.description.toLowerCase().includes(q)
      )
      const inTips = guide.proTips.some((t) => t.toLowerCase().includes(q))

      return inTitle || inSummary || inSteps || inTips
    })
  }, [searchQuery, selectedCategory])

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-16">
      {/* ─── Hero Banner Premium ────────────────────────────────────────── */}
      <div
        className="rounded-3xl overflow-hidden shadow-sm relative text-white p-6 sm:p-10"
        style={{
          background: "linear-gradient(135deg, #00C8B4 0%, #009E8E 60%, #007065 100%)",
        }}
      >
        <div className="relative z-10 space-y-3 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 bg-white/20 backdrop-blur-md border border-white/30 rounded-full px-3 py-1 text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Academia & Manual del Administrador</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
            Aprende a dominar el Consultorio Odontológico
          </h1>
          <p className="text-sm opacity-90 leading-relaxed">
            Guía completa paso a paso diseñada para que el administrador gestione pacientes, citas, cobros, odontogramas e inventario con total facilidad.
          </p>

          {/* Search bar inside Hero */}
          <div className="pt-2">
            <div className="relative max-w-lg">
              <Search className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="¿Qué deseas aprender a hacer? (ej: cobrar cita, odontograma, inventario)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white text-[#1E293B] pl-10 pr-4 py-2.5 rounded-xl text-xs font-medium focus:outline-none shadow-md placeholder:text-[#94A3B8]"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-[#94A3B8] hover:text-[#1E293B]"
                >
                  Limpiar
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ─── Quick Start Checklist Card ─────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-border p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center border border-teal-100">
            <CheckSquare className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[#1E293B]">Checklist Rápido de Buenas Prácticas</h2>
            <p className="text-[11px] text-[#64748B]">Las 6 reglas de oro para operar el sistema con éxito</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          {QUICK_CHECKLIST.map((item, idx) => (
            <div
              key={item.id}
              className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-[#1E293B]"
            >
              <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
              <span>{item.text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ─── Category Filter Pills ──────────────────────────────────────── */}
      <div className="space-y-2">
        <p className="text-xs font-bold text-[#64748B] uppercase tracking-wider">
          Explorar por Módulo
        </p>
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat.id
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3.5 py-1.5 rounded-xl font-bold transition-all whitespace-nowrap cursor-pointer ${
                  isSelected
                    ? "bg-primary text-white shadow-2xs"
                    : "bg-white border border-border text-[#64748B] hover:bg-slate-50 hover:text-[#1E293B]"
                }`}
              >
                {cat.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* ─── Detailed Module Guides Accordion / Cards ──────────────────── */}
      <div className="space-y-4">
        {filteredGuides.length === 0 ? (
          <div className="bg-white rounded-2xl border border-border p-12 text-center text-muted-foreground space-y-2">
            <BookOpen className="w-8 h-8 text-[#94A3B8] mx-auto" />
            <p className="font-bold text-[#1E293B]">No se encontraron tutoriales</p>
            <p className="text-xs text-[#64748B]">
              Intenta con otra palabra clave o selecciona otra categoría.
            </p>
          </div>
        ) : (
          filteredGuides.map((guide) => {
            const Icon = guide.icon
            const isExpanded = expandedModule === guide.id

            return (
              <div
                key={guide.id}
                className="bg-white rounded-2xl border border-border shadow-xs overflow-hidden transition-all duration-200 hover:border-primary/40"
              >
                {/* Header click to toggle */}
                <button
                  onClick={() => setExpandedModule(isExpanded ? null : guide.id)}
                  className="w-full p-5 text-left flex items-start justify-between gap-4 cursor-pointer hover:bg-slate-50/50 transition-colors"
                >
                  <div className="flex items-start gap-3.5">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center border shrink-0 ${guide.badgeColor}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-slate-100 text-[#64748B]">
                          {guide.category}
                        </span>
                        <span className="text-[10px] font-semibold text-[#64748B]">
                          ⏱️ {guide.duration} lectura
                        </span>
                        <span className="text-[10px] font-bold text-teal-700 bg-teal-50 px-2 py-0.2 rounded">
                          {guide.difficulty}
                        </span>
                      </div>
                      <h3 className="text-sm sm:text-base font-bold text-[#1E293B]">
                        {guide.title}
                      </h3>
                      <p className="text-xs text-[#64748B] mt-0.5">{guide.tagline}</p>
                    </div>
                  </div>

                  <div className="p-1 rounded-lg bg-slate-100 text-[#64748B] shrink-0 mt-1">
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </div>
                </button>

                {/* Expanded Content */}
                {isExpanded && (
                  <div className="px-5 pb-6 pt-2 border-t border-slate-100 space-y-5 animate-in fade-in-50 duration-200">
                    <p className="text-xs text-[#475569] leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                      💡 <strong>Resumen:</strong> {guide.summary}
                    </p>

                    {/* Step by step */}
                    <div className="space-y-3">
                      <h4 className="text-xs font-bold text-[#1E293B] uppercase tracking-wider">
                        Pasos a Seguir:
                      </h4>
                      <div className="space-y-2.5">
                        {guide.steps.map((step) => (
                          <div
                            key={step.number}
                            className="flex items-start gap-3 p-3 rounded-xl border border-slate-200 bg-white"
                          >
                            <span className="w-6 h-6 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                              {step.number}
                            </span>
                            <div className="space-y-1 text-xs">
                              <p className="font-bold text-[#1E293B]">{step.title}</p>
                              <p className="text-[#64748B] leading-relaxed">{step.description}</p>
                              {step.highlight && (
                                <p className="text-[11px] font-semibold text-teal-800 bg-teal-50/80 px-2 py-1 rounded-md mt-1 border border-teal-100">
                                  ✓ {step.highlight}
                                </p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Pro Tips */}
                    {guide.proTips && guide.proTips.length > 0 && (
                      <div className="p-3.5 rounded-xl bg-teal-50/60 border border-teal-200 space-y-1.5">
                        <p className="text-xs font-bold text-teal-900 flex items-center gap-1.5">
                          <Lightbulb className="w-3.5 h-3.5 text-teal-700" />
                          Consejos para el Administrador:
                        </p>
                        <ul className="list-disc list-inside text-xs text-teal-800/90 space-y-1 pl-1">
                          {guide.proTips.map((tip, i) => (
                            <li key={i}>{tip}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Direct link button to test the feature */}
                    {guide.directLink && (
                      <div className="pt-2 flex justify-end">
                        <Link
                          href={guide.directLink}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:text-primary/80 bg-slate-50 border border-border px-3.5 py-2 rounded-xl transition-all shadow-2xs hover:bg-teal-50 hover:border-primary/40"
                        >
                          <span>{guide.linkText || "Ir al módulo"}</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })
        )}
      </div>

      {/* ─── Frequently Asked Questions (FAQ) Section ──────────────────── */}
      <div className="bg-white rounded-2xl border border-border p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center border border-amber-200">
            <HelpCircle className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[#1E293B]">Preguntas Frecuentes del Administrador</h2>
            <p className="text-[11px] text-[#64748B]">Respuestas rápidas a las dudas más habituales</p>
          </div>
        </div>

        <div className="divide-y divide-border/60">
          {FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx
            return (
              <div key={idx} className="py-3.5">
                <button
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full text-left flex items-center justify-between gap-3 text-xs font-bold text-[#1E293B] hover:text-primary transition-colors cursor-pointer"
                >
                  <span>{faq.q}</span>
                  <div className="p-1 rounded-md bg-slate-100 text-[#64748B] shrink-0">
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

      {/* ─── Support & Assistance Footer Card ───────────────────────────── */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="space-y-1 text-center sm:text-left">
          <p className="text-sm font-bold">¿Tienes dudas adicionales sobre el sistema?</p>
          <p className="text-xs text-slate-400">
            El sistema está diseñado para que cada acción sea segura y reversible mediante la papelera y el historial.
          </p>
        </div>
        <Link
          href="/"
          className="inline-flex items-center gap-2 bg-primary hover:bg-primary/90 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-all shadow-xs shrink-0"
        >
          <span>Ir al Panel Principal</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  )
}
