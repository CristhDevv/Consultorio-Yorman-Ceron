"use client"

import { useState, useTransition, useRef } from "react"
import {
  registerInventoryMovement,
  type InventoryProduct,
  type MovementSuccess,
} from "@/domains/inventory/actions"
import {
  ArrowDownUp,
  Package,
  Layers,
  FileText,
  CheckCircle2,
  AlertCircle,
  Loader2,
  PlusCircle,
} from "lucide-react"

// ─── Props ────────────────────────────────────────────────────────────────────
interface MovementFormProps {
  products: InventoryProduct[]
}

// ─── Estado de UI ─────────────────────────────────────────────────────────────
type FormState =
  | { status: "idle" }
  | { status: "success"; confirmation: MovementSuccess }
  | { status: "error"; message: string; availableStock?: number }

export default function MovementForm({ products }: MovementFormProps) {
  const [state, setState] = useState<FormState>({ status: "idle" })
  const [isPending, startTransition] = useTransition()
  const formRef = useRef<HTMLFormElement>(null)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()

    const formData = new FormData(e.currentTarget)
    const productId = formData.get("productId") as string
    const type = formData.get("type") as "entrada" | "salida"
    const quantityRaw = formData.get("quantity") as string
    const reason = (formData.get("reason") as string).trim()

    const quantity = parseInt(quantityRaw, 10)

    if (!productId) {
      setState({ status: "error", message: "Debe seleccionar un producto." })
      return
    }
    if (!type) {
      setState({ status: "error", message: "Debe seleccionar el tipo de movimiento." })
      return
    }
    if (!quantityRaw || isNaN(quantity) || quantity <= 0) {
      setState({ status: "error", message: "La cantidad debe ser un número entero mayor que cero." })
      return
    }

    startTransition(async () => {
      const result = await registerInventoryMovement({ productId, type, quantity, reason })

      if (result.success) {
        formRef.current?.reset()
        setState({ status: "success", confirmation: result.data })
      } else {
        setState({
          status: "error",
          message: result.error,
          availableStock: "availableStock" in result ? result.availableStock : undefined,
        })
      }
    })
  }

  return (
    <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-7 shadow-xs relative overflow-hidden border-t-4 border-t-teal-500">
      {/* Encabezado de sección */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-teal-50 text-teal-600 border border-teal-100 flex items-center justify-center shrink-0">
            <ArrowDownUp className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-[#1E293B] tracking-tight">
              Registrar Movimiento de Stock
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Registra una entrada o salida de insumos del inventario.
            </p>
          </div>
        </div>
        <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-teal-50 text-teal-700 border border-teal-200">
          Kardex
        </span>
      </div>

      {/* Banner de éxito */}
      {state.status === "success" && (
        <div
          role="status"
          aria-live="polite"
          className="mb-5 flex items-start gap-3 bg-teal-50 border border-teal-200 rounded-2xl p-4 shadow-2xs"
        >
          <CheckCircle2 className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-teal-900 text-xs font-extrabold">
              Movimiento registrado correctamente
            </p>
            <p className="text-teal-700 text-xs mt-0.5">
              <span className="capitalize font-bold">{state.confirmation.type}</span>
              {" de "}
              <span className="font-bold">{state.confirmation.quantity}</span>
              {" unidad(es) de "}
              <span className="font-bold">{state.confirmation.productName}</span>
              {" procesada exitosamente."}
            </p>
          </div>
        </div>
      )}

      {/* Banner de error */}
      {state.status === "error" && (
        <div
          role="alert"
          aria-live="assertive"
          className="mb-5 flex items-start gap-3 bg-red-50 border border-red-200 rounded-2xl p-4 shadow-2xs"
        >
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-red-900 text-xs font-extrabold">{state.message}</p>
            {state.availableStock !== undefined && (
              <p className="text-red-700 text-xs mt-0.5">
                Stock disponible actual:{" "}
                <span className="font-bold">{state.availableStock}</span> unidad(es).
              </p>
            )}
          </div>
        </div>
      )}

      {/* Formulario */}
      <form
        ref={formRef}
        onSubmit={handleSubmit}
        id="movement-form"
        className="grid grid-cols-1 sm:grid-cols-2 gap-4"
      >
        {/* Producto */}
        <div className="sm:col-span-2 space-y-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="movement-product"
              className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5"
            >
              <span>Producto / Insumo</span>
              <span className="text-red-500">*</span>
            </label>
            <button
              type="button"
              onClick={() => {
                const element = document.getElementById("product-form-card")
                if (element) {
                  element.scrollIntoView({ behavior: "smooth" })
                  const nameInput = document.getElementById("product-name")
                  if (nameInput) {
                    nameInput.focus()
                  }
                  element.classList.add("ring-2", "ring-amber-500", "transition-all")
                  setTimeout(() => {
                    element.classList.remove("ring-2", "ring-amber-500")
                  }, 1500)
                }
              }}
              className="text-xs font-bold text-primary hover:underline cursor-pointer flex items-center gap-1"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>+ Nuevo Insumo / Producto</span>
            </button>
          </div>
          <div className="relative">
            <Package className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              id="movement-product"
              name="productId"
              required
              defaultValue=""
              className="w-full bg-slate-50/50 border border-slate-200 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all cursor-pointer font-medium"
              disabled={isPending}
            >
              <option value="" disabled>
                Seleccionar producto del inventario…
              </option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  📦 {p.name} — Stock: {p.current_stock} {p.unit}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Tipo de movimiento */}
        <div className="space-y-1.5">
          <label
            htmlFor="movement-type"
            className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5"
          >
            <span>Tipo de Operación</span>
            <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <ArrowDownUp className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              id="movement-type"
              name="type"
              required
              defaultValue=""
              className="w-full bg-slate-50/50 border border-slate-200 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all cursor-pointer font-semibold"
              disabled={isPending}
            >
              <option value="" disabled>
                Seleccionar…
              </option>
              <option value="entrada">🟢 Entrada (Ingreso de Stock)</option>
              <option value="salida">🔴 Salida (Uso Clínico / Descarte)</option>
            </select>
          </div>
        </div>

        {/* Cantidad */}
        <div className="space-y-1.5">
          <label
            htmlFor="movement-quantity"
            className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5"
          >
            <span>Cantidad de Unidades</span>
            <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <Layers className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="movement-quantity"
              name="quantity"
              type="number"
              min={1}
              step={1}
              required
              placeholder="Ej: 10"
              className="w-full bg-slate-50/50 border border-slate-200 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-[#1E293B] placeholder:text-slate-400/80 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all font-medium font-mono"
              disabled={isPending}
            />
          </div>
        </div>

        {/* Motivo (opcional) */}
        <div className="sm:col-span-2 space-y-1.5">
          <label
            htmlFor="movement-reason"
            className="text-xs font-bold uppercase tracking-wider text-slate-700"
          >
            Motivo / Nota de Movimiento <span className="text-slate-400 font-normal lowercase">(opcional)</span>
          </label>
          <div className="relative">
            <FileText className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="movement-reason"
              name="reason"
              type="text"
              maxLength={300}
              placeholder="Ej: Compra de lote mensual, descarte por vencimiento..."
              className="w-full bg-slate-50/50 border border-slate-200 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-[#1E293B] placeholder:text-slate-400/80 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all font-medium"
              disabled={isPending}
            />
          </div>
        </div>

        {/* Botón de envío */}
        <div className="sm:col-span-2 flex justify-end mt-2">
          <button
            id="movement-submit"
            type="submit"
            disabled={isPending}
            className="inline-flex items-center gap-2 bg-primary hover:bg-primary/95 disabled:opacity-50 text-white font-extrabold text-xs px-6 py-2.5 rounded-xl transition-all shadow-md hover:scale-102 cursor-pointer"
          >
            {isPending ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Registrando…</span>
              </>
            ) : (
              <>
                <ArrowDownUp className="w-4 h-4" />
                <span>Registrar Movimiento</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
