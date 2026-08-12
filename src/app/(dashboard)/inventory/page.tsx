import React from "react"
import { redirect } from "next/navigation"
import { getCurrentUserWithRole } from "@/shared/lib/supabase/auth"
import { getInventoryProducts } from "@/domains/inventory/actions"
import { getAllowedBranches, resolveActiveBranch } from "@/domains/branches/session"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/components/ui/table"
import MovementForm from "@/domains/inventory/components/MovementForm"
import ProductForm from "@/domains/inventory/components/ProductForm"
import { StatusBadge } from "@/shared/components/ui/status-badge"
import { Package, AlertTriangle, Boxes, DollarSign } from "lucide-react"

export const metadata = {
  title: "Catálogo de Inventario - Consultorio Odontológico",
  description: "Visualización y gestión del stock del consultorio.",
}

export default async function InventoryPage() {
  const { user, profile, role } = await getCurrentUserWithRole()

  if (!user || !profile) {
    redirect("/login")
  }

  // Solo administradores pueden ver el catálogo de inventario
  if (role !== "administrador") {
    redirect("/")
  }

  // Fetch paralelo
  const [allowedBranches, resolvedBranch, products] = await Promise.all([
    getAllowedBranches(user.id, role || ""),
    resolveActiveBranch(user.id, role || ""),
    getInventoryProducts(),
  ])

  // Ordenar productos: bajo stock primero, luego alfabéticamente
  const sortedProducts = [...products].sort((a, b) => {
    const aLow = a.current_stock <= a.min_stock ? 0 : 1
    const bLow = b.current_stock <= b.min_stock ? 0 : 1
    if (aLow !== bLow) return aLow - bLow
    return a.name.localeCompare(b.name)
  })

  const lowStockCount = products.filter((p) => p.current_stock <= p.min_stock).length
  const totalInventoryValue = products.reduce((acc, p) => {
    const cost = Number((p as unknown as { cost_price?: number }).cost_price ?? 0)
    return acc + cost * Number(p.current_stock)
  }, 0)

  return (
    <div className="flex flex-col gap-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground flex items-center gap-3">
          Inventario y Suministros
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Control de existencias, insumos médicos y registro de entradas y salidas.
        </p>
      </div>

      {/* ── KPI Summary Cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-border shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-[#64748B] uppercase tracking-wider">Total Insumos</p>
            <p className="text-2xl font-extrabold text-[#1E293B] mt-1">{products.length}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 border border-teal-100 flex items-center justify-center">
            <Boxes className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-border shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-[#64748B] uppercase tracking-wider">Valor en Bodega</p>
            <p className="text-xl font-extrabold text-emerald-700 mt-1 font-mono">
              ${totalInventoryValue.toLocaleString("es-CO")}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-border shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-[#64748B] uppercase tracking-wider">Stock Crítico</p>
            <p className="text-2xl font-extrabold text-amber-700 mt-1">{lowStockCount}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 border border-amber-200 flex items-center justify-center">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* ── Catálogo de productos ── */}
      <div className="bg-white border border-border rounded-2xl overflow-hidden shadow-xs">
        <div className="px-5 py-4 border-b border-border bg-slate-50/60 flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#1E293B]">Catálogo de Productos</h2>
          <span className="text-xs text-[#64748B]">{products.length} productos registrados</span>
        </div>

        <Table>
          <TableHeader className="bg-slate-50/70 border-b border-border">
            <TableRow className="border-b border-border hover:bg-transparent">
              <TableHead className="text-muted-foreground font-bold text-xs uppercase tracking-wider">Producto</TableHead>
              <TableHead className="text-muted-foreground font-bold text-xs uppercase tracking-wider">Unidad</TableHead>
              <TableHead className="text-right text-muted-foreground font-bold text-xs uppercase tracking-wider">Costo Unit.</TableHead>
              <TableHead className="text-center text-muted-foreground font-bold text-xs uppercase tracking-wider">Stock Actual</TableHead>
              <TableHead className="text-right text-muted-foreground font-bold text-xs uppercase tracking-wider">Valor Total</TableHead>
              <TableHead className="text-center text-muted-foreground font-bold text-xs uppercase tracking-wider">Estado</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedProducts.length === 0 ? (
              <TableRow className="border-b border-border hover:bg-transparent">
                <TableCell colSpan={6} className="text-center py-10 text-muted-foreground">
                  <Package className="w-8 h-8 mx-auto text-[#94A3B8] mb-2" />
                  <p className="font-bold text-[#1E293B]">No hay productos registrados</p>
                  <p className="text-xs text-[#64748B]">Agrega tu primer producto con el formulario inferior.</p>
                </TableCell>
              </TableRow>
            ) : (
              sortedProducts.map((product) => {
                const isLowStock = product.current_stock <= product.min_stock
                const isOutOfStock = product.current_stock === 0
                const costPrice = Number((product as unknown as { cost_price?: number }).cost_price ?? 0)
                const totalValue = costPrice * Number(product.current_stock)

                return (
                  <TableRow
                    key={product.id}
                    className="border-b border-border/60 hover:bg-slate-50/70 transition-colors"
                  >
                    <TableCell className="font-bold text-foreground">
                      <div className="flex items-center gap-2">
                        {isLowStock && (
                          <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0 animate-pulse" />
                        )}
                        <span>{product.name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-[#64748B] text-xs">
                      {product.unit}
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs text-[#1E293B]">
                      ${costPrice.toLocaleString("es-CO")}
                    </TableCell>
                    <TableCell className="text-center font-bold text-foreground">
                      <span className={`px-2 py-0.5 rounded-lg ${isLowStock ? "bg-amber-100 text-amber-900 font-mono" : ""}`}>
                        {product.current_stock}
                      </span>
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs font-bold text-emerald-800">
                      ${totalValue.toLocaleString("es-CO")}
                    </TableCell>
                    <TableCell className="text-center">
                      <StatusBadge
                        status={isOutOfStock ? "agotado" : isLowStock ? "bajo_stock" : "normal"}
                      />
                    </TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* ── Formularios de Gestión de Inventario ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <ProductForm
          allowedBranches={allowedBranches}
          defaultBranchId={resolvedBranch.activeBranchId}
        />
        <MovementForm products={products} />
      </div>
    </div>
  )
}
