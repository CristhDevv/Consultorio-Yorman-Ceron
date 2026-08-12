"use client"

import { useState, useTransition, useRef } from "react"
import { createInventoryProduct, type InventoryProduct } from "@/domains/inventory/actions"
import {
  Package,
  Box,
  Layers,
  AlertTriangle,
  DollarSign,
  Building2,
  PlusCircle,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react"

interface AllowedBranch {
  id: string
  name: string
}

interface ProductFormProps {
  allowedBranches?: AllowedBranch[]
  defaultBranchId?: string | null
}

type FormState =
  | { status: "idle" }
  | { status: "success"; product: InventoryProduct }
  | { status: "error"; message: string }

export default function ProductForm({ allowedBranches, defaultBranchId }: ProductFormProps) {
  const [state, setState] = useState<FormState>({ status: "idle" })
  const [isPending, startTransition] = useTransition()
  const formRef = useRef<HTMLFormElement>(null)
  const branchesList = allowedBranches || []

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()

    const formData = new FormData(e.currentTarget)
    const name = (formData.get("name") as string).trim()
    const unit = (formData.get("unit") as string).trim()
    const minStockRaw = formData.get("minStock") as string
    const currentStockRaw = formData.get("currentStock") as string
    const branchId = (formData.get("branchId") as string) ?? ""

    const minStock = parseInt(minStockRaw, 10)
    const currentStock = parseInt(currentStockRaw, 10)
    const costPriceRaw = formData.get("costPrice") as string
    const costPrice = costPriceRaw ? parseFloat(costPriceRaw) : 0

    if (!name) {
      setState({ status: "error", message: "El nombre del producto no puede estar vacío." })
      return
    }
    if (!unit) {
      setState({ status: "error", message: "Debe especificar una unidad de medida (ej: Unidades, Cajas)." })
      return
    }
    if (!minStockRaw || isNaN(minStock) || minStock < 0) {
      setState({ status: "error", message: "El stock mínimo debe ser un número entero mayor o igual a cero." })
      return
    }
    if (!currentStockRaw || isNaN(currentStock) || currentStock < 0) {
      setState({ status: "error", message: "El stock inicial debe ser un número entero mayor o igual a cero." })
      return
    }

    startTransition(async () => {
      const result = await createInventoryProduct({ name, unit, minStock, currentStock, branchId, costPrice })

      if (result.success) {
        formRef.current?.reset()
        setState({ status: "success", product: result.data })
      } else {
        setState({ status: "error", message: result.error })
      }
    })
  }

  return (
    <div id="product-form-card" className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-7 shadow-xs relative overflow-hidden border-t-4 border-t-amber-500">
      {/* Encabezado de sección */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 border border-amber-100 flex items-center justify-center shrink-0">
            <Package className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-[#1E293B] tracking-tight">
              Nuevo Insumo / Producto
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Registra un nuevo material odontológico en el catálogo.
            </p>
          </div>
        </div>
        <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
          Catálogo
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
              Producto agregado correctamente
            </p>
            <p className="text-teal-700 text-xs mt-0.5">
              El insumo <span className="font-bold">{state.product.name}</span> se ingresó con un stock inicial de <span className="font-bold">{state.product.current_stock} {state.product.unit}</span>.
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
          </div>
        </div>
      )}

      {/* Formulario */}
      <form
        ref={formRef}
        onSubmit={handleSubmit}
        id="product-form"
        className="grid grid-cols-1 sm:grid-cols-2 gap-4"
      >
        {/* Nombre del Producto */}
        <div className="sm:col-span-2 space-y-1.5">
          <label
            htmlFor="product-name"
            className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5"
          >
            <span>Nombre del Producto</span>
            <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <Package className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="product-name"
              name="name"
              type="text"
              required
              placeholder="Ej: Anestesia dental 2%, Guantes de látex M..."
              className="w-full bg-slate-50/50 border border-slate-200 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-[#1E293B] placeholder:text-slate-400/80 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all font-medium"
              disabled={isPending}
            />
          </div>
        </div>

        {/* Unidad de medida */}
        <div className="space-y-1.5">
          <label
            htmlFor="product-unit"
            className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5"
          >
            <span>Unidad de Medida</span>
            <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <Box className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              id="product-unit"
              name="unit"
              required
              defaultValue="Unidades"
              className="w-full bg-slate-50/50 border border-slate-200 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all cursor-pointer font-medium"
              disabled={isPending}
            >
              <option value="Unidades">Unidades</option>
              <option value="Cajas">Cajas</option>
              <option value="Frascos">Frascos</option>
              <option value="Tubos">Tubos</option>
              <option value="Gramos">Gramos</option>
              <option value="Mililitros">Mililitros</option>
            </select>
          </div>
        </div>

        {/* Stock inicial */}
        <div className="space-y-1.5">
          <label
            htmlFor="product-current-stock"
            className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5"
          >
            <span>Stock Inicial</span>
            <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <Layers className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="product-current-stock"
              name="currentStock"
              type="number"
              min={0}
              step={1}
              required
              placeholder="Ej: 50"
              className="w-full bg-slate-50/50 border border-slate-200 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-[#1E293B] placeholder:text-slate-400/80 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all font-medium font-mono"
              disabled={isPending}
            />
          </div>
        </div>

        {/* Stock mínimo */}
        <div className="space-y-1.5">
          <label
            htmlFor="product-min-stock"
            className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5"
          >
            <span>Stock Mínimo (Alerta)</span>
            <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <AlertTriangle className="w-4 h-4 text-amber-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="product-min-stock"
              name="minStock"
              type="number"
              min={0}
              step={1}
              required
              placeholder="Ej: 5"
              className="w-full bg-slate-50/50 border border-slate-200 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-[#1E293B] placeholder:text-slate-400/80 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all font-medium font-mono"
              disabled={isPending}
            />
          </div>
        </div>

        {/* Precio de Costo Unitario */}
        <div className="space-y-1.5">
          <label
            htmlFor="product-cost-price"
            className="text-xs font-bold uppercase tracking-wider text-slate-700"
          >
            Precio de Costo (COP)
          </label>
          <div className="relative">
            <DollarSign className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="product-cost-price"
              name="costPrice"
              type="number"
              min={0}
              step="any"
              placeholder="Ej: 15000"
              className="w-full bg-slate-50/50 border border-slate-200 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-[#1E293B] placeholder:text-slate-400/80 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all font-medium font-mono"
              disabled={isPending}
            />
          </div>
        </div>

        {/* Sucursal */}
        <div className="space-y-1.5 sm:col-span-2">
          <label
            htmlFor="product-branch"
            className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5"
          >
            <Building2 className="w-3.5 h-3.5 text-amber-600" />
            <span>Sucursal Asignada</span>
          </label>
          <select
            id="product-branch"
            name="branchId"
            defaultValue={defaultBranchId || ""}
            className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all cursor-pointer font-semibold"
            disabled={isPending}
          >
            <option value="">Sin sucursal asignada (Global)</option>
            {branchesList.map(b => (
              <option key={b.id} value={b.id}>
                🏢 {b.name}
              </option>
            ))}
          </select>
        </div>

        {/* Botón de envío */}
        <div className="sm:col-span-2 flex justify-end mt-3">
          <button
            id="product-submit"
            type="submit"
            disabled={isPending}
            className="inline-flex items-center gap-2 bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white font-extrabold text-xs px-6 py-2.5 rounded-xl transition-all shadow-md hover:scale-102 cursor-pointer"
          >
            {isPending ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Creando producto…</span>
              </>
            ) : (
              <>
                <PlusCircle className="w-4 h-4" />
                <span>Agregar al Catálogo</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
