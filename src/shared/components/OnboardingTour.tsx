"use client"

import React, { useState, useEffect } from "react"
import {
  Sparkles,
  Building2,
  Users,
  CalendarDays,
  DollarSign,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Compass,
} from "lucide-react"

export default function OnboardingTour() {
  const [isOpen, setIsOpen] = useState(false)
  const [currentStep, setCurrentStep] = useState(0)

  useEffect(() => {
    // Verificar si el tour ya fue completado
    const completed = localStorage.getItem("yorman_ceron_onboarding_completed")
    if (completed !== "true") {
      const timer = setTimeout(() => setIsOpen(true), 0)
      return () => clearTimeout(timer)
    }
  }, [])

  if (!isOpen) return null

  const steps = [
    {
      title: "¡Bienvenido a tu Plataforma Médica! 🦷✨",
      subtitle: "Un sistema dental moderno de alta velocidad y tecnología de punta.",
      content: (
        <div className="space-y-4">
          <p className="text-sm text-slate-600 leading-relaxed">
            Esta plataforma ha sido diseñada exclusivamente para ser <strong>intuitiva, rápida y fluida</strong>, permitiéndote gestionar tu consultorio sin esperas ni pantallas lentas.
          </p>
          <div className="p-4 bg-teal-50 border border-teal-100 rounded-2xl flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-primary shrink-0 mt-0.5" />
            <p className="text-xs text-teal-850 leading-relaxed">
              <strong>Entorno listo para operar:</strong> La base de datos está activa y completamente limpia, lista para que comiences a registrar la información real de tu clínica.
            </p>
          </div>
        </div>
      ),
      icon: Compass,
      colorClass: "bg-teal-50 text-teal-600 border-teal-100",
    },
    {
      title: "🏢 Paso 1: Selecciona tu Sucursal",
      subtitle: "Toda la información se filtra según tu sede activa.",
      content: (
        <div className="space-y-4">
          <p className="text-sm text-slate-600 leading-relaxed">
            En la <strong>barra lateral izquierda</strong>, justo debajo del logotipo principal, encontrarás el selector de sucursal.
          </p>
          <p className="text-sm text-slate-600 leading-relaxed">
            Asegúrate de tener la sede correcta activa para registrar pacientes, citas e insumos. Si tienes el rol de Administrador, puedes seleccionar <em>&quot;Todas las sucursales&quot;</em> para ver reportes financieros globales.
          </p>
          <div className="flex items-center gap-2 p-3 bg-slate-50 border border-slate-200 rounded-xl">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
            <span className="text-xs font-bold text-slate-700">Tip: Cambia de sede en cualquier momento.</span>
          </div>
        </div>
      ),
      icon: Building2,
      colorClass: "bg-blue-50 text-blue-600 border-blue-100",
    },
    {
      title: "👤 Paso 2: Directorio Clínico de Pacientes",
      subtitle: "Registra expedientes con alergias y radiografías.",
      content: (
        <div className="space-y-4">
          <p className="text-sm text-slate-600 leading-relaxed">
            Registra a tus pacientes en el menú <strong>Pacientes ➔ + Nuevo Paciente</strong>.
          </p>
          <p className="text-sm text-slate-600 leading-relaxed">
            El sistema incluye alertas médicas visuales de color naranja si ingresas alergias o enfermedades, y te permite interactuar con el <strong>Odontograma Dental interactivo</strong> para marcar tratamientos pieza por pieza.
          </p>
        </div>
      ),
      icon: Users,
      colorClass: "bg-violet-50 text-violet-600 border-violet-100",
    },
    {
      title: "📅 Paso 3: Agenda de Citas Inteligente",
      subtitle: "Reserva turnos evitando cruces de horarios.",
      content: (
        <div className="space-y-4">
          <p className="text-sm text-slate-600 leading-relaxed">
            Agenda turnos en segundos. El sistema calcula automáticamente los <strong>bloques horarios disponibles</strong> de cada doctor evitando colisiones.
          </p>
          <div className="p-3.5 bg-emerald-50 border border-emerald-100 rounded-xl space-y-2">
            <p className="text-xs font-bold text-emerald-800">✨ Atajo Clínico Inline:</p>
            <p className="text-xs text-emerald-700 leading-relaxed">
              ¿Vas a agendar una cita y el paciente es nuevo? No salgas del formulario, usa el botón <strong>+ Crear Paciente Rápido</strong> para registrarlo e insertarlo en el momento.
            </p>
          </div>
        </div>
      ),
      icon: CalendarDays,
      colorClass: "bg-pink-50 text-pink-600 border-pink-100",
    },
    {
      title: "💰 Paso 4: Finanzas y Suministros",
      subtitle: "Caja registradora de abonos y stock mínimo de seguridad.",
      content: (
        <div className="space-y-4">
          <p className="text-sm text-slate-600 leading-relaxed">
            Lleva el control total de los abonos de tratamientos en la pestaña de <strong>Finanzas</strong>.
          </p>
          <p className="text-sm text-slate-600 leading-relaxed">
            En <strong>Inventario y Suministros</strong> podrás definir alarmas de stock mínimo para que el sistema te advierta con anticipación qué insumos (como guantes o anestesia) están cerca de agotarse.
          </p>
        </div>
      ),
      icon: DollarSign,
      colorClass: "bg-amber-50 text-amber-600 border-amber-100",
    },
  ]

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1)
    } else {
      completeTour()
    }
  }

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  const completeTour = () => {
    localStorage.setItem("yorman_ceron_onboarding_completed", "true")
    setIsOpen(false)
  }

  const ActiveIcon = steps[currentStep].icon

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-md transition-all duration-300">
      <div className="relative w-full max-w-lg bg-white rounded-3xl border border-slate-100 shadow-2xl overflow-hidden flex flex-col transform transition-transform duration-300 scale-100 animate-in fade-in zoom-in-95">
        
        {/* Progress Bar */}
        <div className="w-full bg-slate-100 h-1.5 flex">
          {steps.map((_, idx) => (
            <div
              key={idx}
              className={`flex-1 transition-all duration-300 ${
                idx <= currentStep ? "bg-primary" : "bg-transparent"
              }`}
            />
          ))}
        </div>

        {/* Modal Header & Content */}
        <div className="p-6 sm:p-8 space-y-6 flex-1">
          <div className="flex items-center gap-4">
            <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center shrink-0 ${steps[currentStep].colorClass}`}>
              <ActiveIcon className="w-6 h-6 animate-bounce" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold tracking-widest text-[#64748B]">
                Tour de Bienvenida (Paso {currentStep + 1} de {steps.length})
              </span>
              <h2 className="text-lg sm:text-xl font-extrabold text-[#1E293B] tracking-tight mt-0.5">
                {steps[currentStep].title}
              </h2>
            </div>
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-bold text-primary tracking-wide">
              {steps[currentStep].subtitle}
            </p>
            <div className="pt-2 text-foreground">
              {steps[currentStep].content}
            </div>
          </div>
        </div>

        {/* Modal Footer Controls */}
        <div className="px-6 py-5 bg-slate-50 border-t border-border flex items-center justify-between gap-3">
          <button
            onClick={prevStep}
            disabled={currentStep === 0}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#64748B] hover:text-[#1E293B] disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Atrás</span>
          </button>

          <button
            onClick={nextStep}
            className="inline-flex items-center gap-1.5 bg-primary hover:bg-primary/95 text-white text-xs font-extrabold px-5 py-2.5 rounded-xl transition-all shadow-md hover:scale-102 cursor-pointer"
          >
            <span>{currentStep === steps.length - 1 ? "¡Comenzar Operación!" : "Siguiente"}</span>
            {currentStep === steps.length - 1 ? (
              <CheckCircle2 className="w-4 h-4" />
            ) : (
              <ArrowRight className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
