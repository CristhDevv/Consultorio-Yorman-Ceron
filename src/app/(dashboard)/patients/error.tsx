"use client"

import { useEffect } from "react"
import Link from "next/link"

export default function PatientsError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error("[Pacientes] Error:", error)
  }, [error])

  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] gap-4 max-w-md mx-auto text-center">
      <div className="w-12 h-12 rounded-xl bg-red-50 border border-red-200 flex items-center justify-center text-xl">
        ⚠️
      </div>
      <div>
        <h2 className="text-lg font-bold text-foreground mb-1">Error al cargar pacientes</h2>
        <p className="text-sm text-muted-foreground">
          Hubo un problema al obtener el directorio de pacientes. Verifica tu conexión e intenta de nuevo.
        </p>
      </div>
      <div className="flex gap-3">
        <button
          onClick={reset}
          className="bg-primary hover:bg-primary/90 text-white font-semibold px-4 py-2 rounded-lg text-sm transition-colors"
        >
          Reintentar
        </button>
        <Link
          href="/"
          className="bg-white hover:bg-muted border border-border text-foreground font-semibold px-4 py-2 rounded-lg text-sm transition-colors"
        >
          Ir al inicio
        </Link>
      </div>
    </div>
  )
}
