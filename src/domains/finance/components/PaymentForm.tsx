"use client"

import React, { useState, useTransition, useRef, useCallback } from "react"
import {
  registerPatientPayment,
  getAppointmentPayments,
  type PaymentSuccess,
  type AppointmentPaymentInfo,
} from "@/domains/finance/actions"
import {
  AlertCircle,
  CheckCircle2,
  DollarSign,
  RotateCcw,
  ArrowRightLeft,
  FileText,
  CreditCard,
  Receipt,
  Loader2,
  Printer,
} from "lucide-react"
import { printPaymentReceipt } from "@/shared/lib/export"

// ─── Props ────────────────────────────────────────────────────────────────────
interface PaymentFormProps {
  appointmentId: string
  patientId: string
}

// ─── Estado de UI ─────────────────────────────────────────────────────────────
type FormState =
  | { status: "idle" }
  | { status: "success"; confirmation: PaymentSuccess }
  | { status: "error"; message: string; availableBalance?: number }

const QUICK_AMOUNTS = [20000, 50000, 100000, 200000, 500000]

export default function PaymentForm({ appointmentId, patientId }: PaymentFormProps) {
  const [state, setState] = useState<FormState>({ status: "idle" })
  const [isPending, startTransition] = useTransition()
  
  // Controlled POS States
  const [selectedType, setSelectedType] = useState<"pago" | "reverso">("pago")
  const [amount, setAmount] = useState<number>(0)
  const [reason, setReason] = useState<string>("")
  const [reversedPaymentId, setReversedPaymentId] = useState<string>("")

  const [payments, setPayments] = useState<AppointmentPaymentInfo[]>([])
  const [loadingPayments, setLoadingPayments] = useState(false)
  const formRef = useRef<HTMLFormElement>(null)

  const fetchPayments = useCallback(async () => {
    setLoadingPayments(true)
    const res = await getAppointmentPayments(appointmentId)
    if (res.success) {
      setPayments(res.data)
    }
    setLoadingPayments(false)
  }, [appointmentId])

  const handleTypeChange = (type: "pago" | "reverso") => {
    setSelectedType(type)
    setState({ status: "idle" })
    if (type === "reverso") {
      fetchPayments()
    } else {
      setReversedPaymentId("")
    }
  }

  const handleQuickAdd = (value: number) => {
    setAmount((prev) => prev + value)
  }

  const handleClear = () => {
    setAmount(0)
    setReason("")
    setReversedPaymentId("")
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()

    // ── Client-side validation ──
    if (!selectedType) {
      setState({ status: "error", message: "Debe seleccionar el tipo de transacción." })
      return
    }
    if (amount <= 0) {
      setState({ status: "error", message: "El monto debe ser un número positivo mayor que cero." })
      return
    }
    if (selectedType === "reverso" && !reversedPaymentId) {
      setState({ status: "error", message: "Un reverso debe referenciar el cobro original." })
      return
    }

    startTransition(async () => {
      const result = await registerPatientPayment({
        appointmentId,
        patientId,
        type: selectedType,
        amount,
        reason: reason.trim() || undefined,
        reversedPaymentId: selectedType === "reverso" ? reversedPaymentId : null,
      })

      if (result.success) {
        // Reset states
        handleClear()
        setState({ status: "success", confirmation: result.data })
        if (selectedType === "reverso") {
          fetchPayments()
        }
      } else {
        setState({
          status: "error",
          message: result.error,
          availableBalance: "availableBalance" in result ? result.availableBalance : undefined,
        })
      }
    })
  }

  const formatCurrency = (val: number) => {
    return val.toLocaleString("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0,
    })
  }

  return (
    <div className="bg-white border border-slate-200/80 rounded-3xl shadow-xs p-6 sm:p-7 max-w-4xl mx-auto w-full border-t-4 border-t-emerald-500">
      {/* Encabezado */}
      <div className="mb-6 pb-4 border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center shrink-0">
            <CreditCard className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-[#1E293B] tracking-tight">Terminal de Cobro Médico (POS)</h2>
            <p className="text-xs text-[#64748B] mt-0.5">Registra abonos y reversos de caja de forma ágil y segura.</p>
          </div>
        </div>
        <div className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-full flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          Caja en Línea
        </div>
      </div>

      {/* Banners de Estado */}
      {state.status === "success" && (
        <div
          role="status"
          aria-live="polite"
          className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-teal-50 border border-teal-200 text-teal-900 p-4 rounded-2xl shadow-2xs"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-extrabold">Transacción Registrada con Éxito</p>
              <p className="text-xs text-teal-700 mt-0.5">
                Se ha registrado un <span className="font-bold uppercase">{state.confirmation.type}</span> por{" "}
                <span className="font-bold text-teal-800">{formatCurrency(state.confirmation.amount)}</span> para el paciente <span className="font-bold">{state.confirmation.patientName}</span>.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              printPaymentReceipt({
                paymentId: state.confirmation.paymentId,
                patientName: state.confirmation.patientName,
                appointmentDate: state.confirmation.appointmentDate,
                type: state.confirmation.type,
                amount: state.confirmation.amount,
              })
            }
            className="inline-flex items-center gap-1.5 bg-white hover:bg-teal-100/60 text-teal-800 border border-teal-300 px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition-colors cursor-pointer self-end sm:self-center"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Imprimir Recibo PDF</span>
          </button>
        </div>
      )}

      {state.status === "error" && (
        <div
          role="alert"
          aria-live="assertive"
          className="mb-6 flex items-start gap-3 bg-red-50 border border-red-200 text-red-900 p-4 rounded-2xl shadow-2xs"
        >
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-extrabold">{state.message}</p>
            {state.availableBalance !== undefined && (
              <p className="text-xs text-red-700 mt-0.5">
                El saldo disponible en esta cita es de{" "}
                <span className="font-bold">{formatCurrency(state.availableBalance)}</span>.
              </p>
            )}
          </div>
        </div>
      )}

      {/* Formulario Estilo POS */}
      <form ref={formRef} onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Lado Izquierdo: Consola del Cajero (lg:col-span-7) */}
        <div className="lg:col-span-7 flex flex-col gap-5">
          
          {/* Toggles grandes Pago / Reverso */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => handleTypeChange("pago")}
              className={`flex items-center justify-center gap-2 p-3.5 rounded-2xl border text-xs font-extrabold transition-all shadow-3xs cursor-pointer ${
                selectedType === "pago"
                  ? "bg-emerald-50 text-emerald-800 border-emerald-400 ring-2 ring-emerald-500/20"
                  : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
              }`}
            >
              <DollarSign className="w-4 h-4" />
              <span>REGISTRAR PAGO</span>
            </button>
            <button
              type="button"
              onClick={() => handleTypeChange("reverso")}
              className={`flex items-center justify-center gap-2 p-3.5 rounded-2xl border text-xs font-extrabold transition-all shadow-3xs cursor-pointer ${
                selectedType === "reverso"
                  ? "bg-amber-50 text-amber-800 border-amber-400 ring-2 ring-amber-500/20"
                  : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
              }`}
            >
              <RotateCcw className="w-4 h-4" />
              <span>REGISTRAR REVERSO</span>
            </button>
          </div>

          {/* Pantalla Digital del Monto */}
          <div className="space-y-1.5">
            <label htmlFor="payment-amount" className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Monto a Registrar (COP)
            </label>
            <div className="relative rounded-2xl overflow-hidden shadow-inner border border-slate-950 bg-slate-900 p-4 flex items-center justify-between">
              <span className="text-2xl font-mono text-emerald-400 font-extrabold select-none">$</span>
              <input
                id="payment-amount"
                name="amount"
                type="number"
                min={0}
                required
                value={amount === 0 ? "" : amount}
                onChange={(e) => {
                  const val = parseFloat(e.target.value)
                  setAmount(isNaN(val) ? 0 : val)
                }}
                className="bg-transparent border-0 text-3xl font-mono text-emerald-400 font-extrabold text-right w-full focus:outline-none focus:ring-0 p-0"
                placeholder="0"
              />
            </div>
          </div>

          {/* Teclado rápido de COP */}
          <div className="space-y-1.5">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">Billetes Rápidos</span>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {QUICK_AMOUNTS.map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => handleQuickAdd(val)}
                  className="bg-slate-50 border border-slate-200 hover:bg-slate-100 text-slate-700 font-extrabold py-2.5 px-1 rounded-xl text-xs transition-colors cursor-pointer shadow-3xs"
                >
                  +{val / 1000}K
                </button>
              ))}
              <button
                type="button"
                onClick={handleClear}
                className="bg-red-50 border border-red-200 hover:bg-red-100 text-red-600 font-extrabold py-2.5 px-1 rounded-xl text-xs transition-colors cursor-pointer shadow-3xs"
              >
                Limpiar
              </button>
            </div>
          </div>

          {/* Si es Reverso: Selector de Cobro Original */}
          {selectedType === "reverso" && (
            <div className="space-y-1.5 bg-amber-50/40 border border-amber-200 p-4 rounded-2xl">
              <label htmlFor="payment-reversed-id" className="text-xs font-extrabold text-amber-900 uppercase tracking-wider flex items-center gap-1.5">
                <ArrowRightLeft className="w-3.5 h-3.5 text-amber-600" />
                <span>Seleccionar Pago a Reversar *</span>
              </label>
              {loadingPayments ? (
                <p className="text-xs text-slate-500 animate-pulse py-2">Cargando transacciones de la cita...</p>
              ) : payments.filter((p) => p.type === "pago").length === 0 ? (
                <p className="text-xs text-amber-800 font-medium py-1">No hay cobros activos registrados en esta cita.</p>
              ) : (
                <div className="flex flex-col gap-2 max-h-[160px] overflow-y-auto pr-1">
                  {payments
                    .filter((p) => p.type === "pago" && !p.isReversed)
                    .map((p) => {
                      const isSelected = reversedPaymentId === p.id
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => {
                            setReversedPaymentId(p.id)
                            setAmount(p.amount)
                            setReason(`Reverso del cobro por ${formatCurrency(p.amount)}`)
                          }}
                          className={`w-full text-left p-3 rounded-xl border text-xs flex justify-between items-center transition-all cursor-pointer ${
                            isSelected
                              ? "bg-amber-100 border-amber-300 font-bold text-amber-900"
                              : "bg-white border-slate-200 hover:bg-slate-50 text-slate-700"
                          }`}
                        >
                          <div>
                            <p className="font-bold">{formatCurrency(p.amount)}</p>
                            <p className="text-[10px] text-slate-500 mt-0.5">
                              {new Date(p.createdAt).toLocaleDateString("es-CO", {
                                day: "2-digit",
                                month: "short",
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </p>
                          </div>
                          <span className={`px-2.5 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider ${isSelected ? "bg-amber-200 text-amber-900" : "bg-slate-100 text-slate-600"}`}>
                            {isSelected ? "Seleccionado" : "Clic para Reversar"}
                          </span>
                        </button>
                      )
                    })}
                </div>
              )}
              <input type="hidden" name="reversedPaymentId" value={reversedPaymentId} />
            </div>
          )}

          {/* Motivo de la transacción */}
          <div className="space-y-1.5">
            <label htmlFor="payment-reason" className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-slate-400" />
              <span>Concepto / Motivo de la Transacción</span>
            </label>
            <input
              id="payment-reason"
              name="reason"
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              maxLength={300}
              placeholder="Ej: Abono de procedimiento dental, pago con tarjeta..."
              className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-[#1E293B] placeholder:text-slate-400/80 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-medium"
            />
          </div>

        </div>

        {/* Lado Derecho: Recibo Térmico de Caja (lg:col-span-5) */}
        <div className="lg:col-span-5 w-full flex flex-col gap-4">
          
          {/* Recibo Térmico */}
          <div className="bg-[#FAF9F6] border-2 border-slate-200 shadow-xs rounded-2xl p-5 font-mono text-slate-700 relative overflow-hidden">
            <div className="text-center pb-4 border-b border-dashed border-slate-300 mt-1">
              <Receipt className="w-6 h-6 text-slate-400 mx-auto mb-1" />
              <h4 className="text-xs font-extrabold tracking-wider uppercase">Consultorio Odontológico</h4>
              <p className="text-[10px] text-slate-400 mt-0.5">Yorman Cerón · Caja General</p>
            </div>

            <div className="py-4 flex flex-col gap-2 text-xs border-b border-dashed border-slate-300">
              <div className="flex justify-between">
                <span className="text-slate-400">CITA:</span>
                <span className="font-bold font-mono">{appointmentId.substring(0, 8).toUpperCase()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">PACIENTE:</span>
                <span className="font-bold truncate max-w-[150px] text-right">{patientId.substring(0, 8).toUpperCase()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">OPERACIÓN:</span>
                <span className={`font-bold uppercase ${selectedType === "pago" ? "text-emerald-700" : "text-amber-700"}`}>
                  {selectedType === "pago" ? "Abono / Pago" : "Reverso"}
                </span>
              </div>
              {reason.trim() && (
                <div className="flex flex-col gap-0.5 mt-1 bg-white/60 border border-slate-200/60 p-2 rounded-lg">
                  <span className="text-[9px] text-slate-400 uppercase font-bold">Concepto:</span>
                  <span className="text-[10px] italic leading-relaxed break-words">{reason}</span>
                </div>
              )}
            </div>

            <div className="py-4 flex flex-col gap-1 text-right">
              <span className="text-[10px] text-slate-400 uppercase tracking-widest">Total Transacción</span>
              <span className={`text-2xl font-extrabold tracking-tight ${selectedType === "pago" ? "text-emerald-600" : "text-amber-600"}`}>
                {selectedType === "pago" ? "+" : "-"} {formatCurrency(amount)}
              </span>
            </div>

            <div className="pt-2 text-center text-[9px] text-slate-400 flex flex-col gap-0.5 items-center">
              <div className="w-full h-7 bg-slate-900 border border-slate-950 flex items-center justify-center text-emerald-400 font-mono tracking-widest text-xs font-semibold rounded-lg select-none">
                |||||||| | || ||| | |||
              </div>
              <span className="mt-1">TICKET DE CONTROL INTERNO</span>
            </div>
          </div>

          {/* Botón de Confirmación Principal */}
          <button
            id="payment-submit"
            type="submit"
            disabled={isPending || amount <= 0}
            className={`w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs font-extrabold shadow-md tracking-wider transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${
              selectedType === "pago"
                ? "text-white bg-emerald-600 hover:bg-emerald-700"
                : "text-white bg-amber-600 hover:bg-amber-700"
            }`}
          >
            {isPending ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                <span>PROCESANDO TRANSACCIÓN…</span>
              </>
            ) : selectedType === "pago" ? (
              <>
                <CreditCard className="w-4 h-4" />
                <span>EFECTUAR COBRO (PAGO)</span>
              </>
            ) : (
              <>
                <RotateCcw className="w-4 h-4" />
                <span>EFECTUAR REVERSO</span>
              </>
            )}
          </button>

        </div>

      </form>
    </div>
  )
}
