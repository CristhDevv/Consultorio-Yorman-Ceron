"use client"

/**
 * Genera y descarga un archivo CSV con BOM UTF-8 para compatibilidad directa con Excel en español.
 */
export function downloadCsv(
  filename: string,
  headers: string[],
  rows: (string | number | null | undefined)[][]
) {
  if (typeof window === "undefined") return

  const escapeCsvCell = (cell: string | number | null | undefined): string => {
    if (cell === null || cell === undefined) return ""
    const str = String(cell).replace(/"/g, '""')
    return /[",\n\r;]/.test(str) ? `"${str}"` : str
  }

  const csvLines = [
    headers.map(escapeCsvCell).join(","),
    ...rows.map((row) => row.map(escapeCsvCell).join(",")),
  ]

  // \uFEFF = UTF-8 BOM para que Microsoft Excel reconozca tildes y eñes automáticamente
  const blob = new Blob(["\uFEFF" + csvLines.join("\r\n")], {
    type: "text/csv;charset=utf-8;",
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.setAttribute("download", filename.endsWith(".csv") ? filename : `${filename}.csv`)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export interface PrintableReceiptInput {
  paymentId: string
  patientName: string
  patientDocument?: string
  appointmentDate?: string
  reason?: string | null
  type: "pago" | "reverso"
  amount: number
  createdAt?: string
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}

/**
 * Abre una ventana limpia con formato de recibo de caja odontológico y dispara la impresión / guardado en PDF.
 */
export function printPaymentReceipt(input: PrintableReceiptInput) {
  if (typeof window === "undefined") return

  const printWindow = window.open("", "_blank", "width=720,height=820,noopener,noreferrer")
  if (!printWindow) return

  const formattedAmount = input.amount.toLocaleString("es-CO", {
    style: "currency",
    currency: "COP",
    minimumFractionDigits: 0,
  })

  const issueDate = input.createdAt ? new Date(input.createdAt) : new Date()
  const formattedIssueDate = issueDate.toLocaleString("es-CO", {
    timeZone: "America/Bogota",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  })

  const formattedApptDate = input.appointmentDate
    ? new Date(input.appointmentDate).toLocaleDateString("es-CO", {
        timeZone: "UTC",
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "—"

  const receiptCode = input.paymentId.substring(0, 8).toUpperCase()
  const isPago = input.type === "pago"

  const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <title>Comprobante de Caja #${escapeHtml(receiptCode)}</title>
  <style>
    * { box-sizing: border-box; }
    body {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      color: #1e293b;
      background: #f8fafc;
      margin: 0;
      padding: 32px 16px;
    }
    .receipt {
      max-width: 600px;
      margin: 0 auto;
      background: #ffffff;
      border: 1px solid #cbd5e1;
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
    }
    .header {
      background: linear-gradient(135deg, #00C8B4 0%, #008F80 100%);
      color: #ffffff;
      padding: 24px 28px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .header h1 {
      margin: 0;
      font-size: 20px;
      font-weight: 800;
    }
    .header p {
      margin: 4px 0 0 0;
      font-size: 12px;
      opacity: 0.9;
    }
    .badge {
      background: rgba(255,255,255,0.2);
      border: 1px solid rgba(255,255,255,0.4);
      padding: 6px 12px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.5px;
      text-transform: uppercase;
    }
    .body {
      padding: 28px;
    }
    .row {
      display: flex;
      justify-content: space-between;
      padding: 10px 0;
      border-bottom: 1px dashed #e2e8f0;
      font-size: 13px;
    }
    .row strong {
      color: #0f172a;
    }
    .label {
      color: #64748b;
      font-weight: 600;
    }
    .total-box {
      margin-top: 24px;
      padding: 18px 20px;
      border-radius: 12px;
      background: ${isPago ? "#ecfdf5" : "#fffbeb"};
      border: 1px solid ${isPago ? "#a7f3d0" : "#fde68a"};
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .total-label {
      font-size: 12px;
      font-weight: 700;
      text-transform: uppercase;
      color: ${isPago ? "#065f46" : "#92400e"};
    }
    .total-amount {
      font-size: 24px;
      font-weight: 800;
      color: ${isPago ? "#047857" : "#b45309"};
    }
    .signatures {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 32px;
      margin-top: 48px;
      text-align: center;
      font-size: 11px;
      color: #64748b;
    }
    .sig-line {
      border-top: 1px solid #94a3b8;
      padding-top: 8px;
    }
    .footer {
      background: #f8fafc;
      padding: 14px 28px;
      text-align: center;
      font-size: 11px;
      color: #64748b;
      border-top: 1px solid #e2e8f0;
    }
    @media print {
      body { background: #ffffff; padding: 0; }
      .receipt { box-shadow: none; border: 1px solid #000; }
    }
  </style>
</head>
<body>
  <div class="receipt">
    <div class="header">
      <div>
        <h1>Consultorio Odontológico</h1>
        <p>Dr. Yorman Cerón · Comprobante Oficial de Caja</p>
      </div>
      <div class="badge">${isPago ? "Recibo de Pago" : "Nota de Reverso"}</div>
    </div>
    <div class="body">
      <div class="row">
        <span class="label">No. de Comprobante:</span>
        <strong>#${escapeHtml(receiptCode)}</strong>
      </div>
      <div class="row">
        <span class="label">Fecha y Hora de Emisión:</span>
        <strong>${escapeHtml(formattedIssueDate)}</strong>
      </div>
      <div class="row">
        <span class="label">Paciente:</span>
        <strong>${escapeHtml(input.patientName)}</strong>
      </div>
      ${
        input.patientDocument
          ? `<div class="row"><span class="label">Documento:</span><strong>${escapeHtml(input.patientDocument)}</strong></div>`
          : ""
      }
      <div class="row">
        <span class="label">Fecha de Cita Asociada:</span>
        <strong>${escapeHtml(formattedApptDate)}</strong>
      </div>
      <div class="row">
        <span class="label">Concepto / Detalle:</span>
        <strong>${escapeHtml(input.reason || (isPago ? "Abono a tratamiento odontológico" : "Reverso de transacción"))}</strong>
      </div>

      <div class="total-box">
        <span class="total-label">${isPago ? "Total Recibido" : "Total Reversado"}</span>
        <span class="total-amount">${isPago ? "+" : "-"} ${escapeHtml(formattedAmount)}</span>
      </div>

      <div class="signatures">
        <div class="sig-line">Firma Autorizada / Caja</div>
        <div class="sig-line">Firma del Paciente</div>
      </div>
    </div>
    <div class="footer">
      Conserve este comprobante como soporte de su transacción · Consultorio Odontológico Dr. Yorman Cerón
    </div>
  </div>
  <script>
    window.onload = function() {
      window.focus();
      window.print();
    };
  </script>
</body>
</html>`

  printWindow.document.open()
  printWindow.document.write(html)
  printWindow.document.close()
}

/**
 * Construye una URL de WhatsApp (wa.me) con código de país por defecto (+57 Colombia)
 * y un mensaje prellenado de recordatorio de cita odontológica.
 */
export function buildWhatsAppReminderUrl(params: {
  phone: string | null | undefined
  patientName: string
  startsAtIso: string
  dentistName?: string | null
  branchName?: string | null
  reason?: string | null
}): string | null {
  if (!params.phone) return null
  const digits = params.phone.replace(/\D/g, "")
  if (digits.length < 7) return null

  const normalizedPhone =
    digits.length === 10 && digits.startsWith("3") ? `57${digits}` : digits

  const dateObj = new Date(params.startsAtIso)
  const dateStr = dateObj.toLocaleDateString("es-CO", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  })
  const timeStr = dateObj.toLocaleTimeString("es-CO", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "UTC",
  })

  const dentistPart = params.dentistName ? ` con el Dr(a). ${params.dentistName}` : ""
  const branchPart = params.branchName ? ` (${params.branchName})` : ""
  const reasonPart = params.reason ? ` para *${params.reason}*` : ""

  const message = `Hola *${params.patientName}*, te saludamos del *Consultorio Odontológico Dr. Yorman Cerón*${branchPart}. Te recordamos tu cita odontológica${reasonPart} programada para el *${dateStr}* a las *${timeStr}*${dentistPart}. Por favor confírmanos tu asistencia por este medio. ¡Te esperamos!`

  return `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(message)}`
}

export interface PrintableClinicalDocumentInput {
  docCategory: "receta" | "consentimiento" | "certificado" | "historia"
  title: string
  patientName: string
  patientDocument: string
  patientBirthDate?: string
  patientPhone?: string | null
  branchName?: string | null
  dentistName?: string | null
  allergies?: string | null
  diseases?: string | null
  medications?: string | null
  bodyTitle?: string
  bodyContent: string
  recommendations?: string
}

/**
 * Genera e imprime un documento clínico oficial con membrete (Receta, Consentimiento Informado,
 * Certificado/Incapacidad o Resumen de Historia Clínica).
 */
export function printClinicalDocument(input: PrintableClinicalDocumentInput) {
  if (typeof window === "undefined") return

  const printWindow = window.open("", "_blank", "width=800,height=900,noopener,noreferrer")
  if (!printWindow) return

  const issueDate = new Date().toLocaleString("es-CO", {
    timeZone: "America/Bogota",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  })

  const hasAlert = Boolean(input.allergies && input.allergies.trim().length > 0)

  const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(input.title)} - ${escapeHtml(input.patientName)}</title>
  <style>
    * { box-sizing: border-box; }
    body {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      color: #1e293b;
      background: #f8fafc;
      margin: 0;
      padding: 28px 16px;
      line-height: 1.5;
    }
    .doc {
      max-width: 720px;
      margin: 0 auto;
      background: #ffffff;
      border: 1px solid #cbd5e1;
      border-radius: 16px;
      overflow: hidden;
    }
    .header {
      background: linear-gradient(135deg, #00C8B4 0%, #007A6E 100%);
      color: #ffffff;
      padding: 24px 30px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .header h1 { margin: 0; font-size: 21px; font-weight: 800; }
    .header p { margin: 4px 0 0 0; font-size: 12px; opacity: 0.92; }
    .doc-tag {
      background: rgba(255,255,255,0.2);
      border: 1px solid rgba(255,255,255,0.4);
      padding: 6px 14px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.6px;
    }
    .content { padding: 28px 30px; }
    .patient-box {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 16px 20px;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px 24px;
      font-size: 13px;
      margin-bottom: 20px;
    }
    .alert-box {
      background: #fef2f2;
      border: 1px solid #fecaca;
      color: #991b1b;
      border-radius: 10px;
      padding: 12px 16px;
      font-size: 12px;
      margin-bottom: 20px;
    }
    .section-title {
      font-size: 13px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      color: #0f766e;
      border-bottom: 2px solid #ccfbf1;
      padding-bottom: 6px;
      margin: 20px 0 12px 0;
    }
    .body-text {
      white-space: pre-wrap;
      font-size: 14px;
      color: #0f172a;
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 18px;
      min-height: 150px;
    }
    .signatures {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 40px;
      margin-top: 56px;
      text-align: center;
      font-size: 12px;
      color: #475569;
    }
    .sig-line {
      border-top: 1px solid #64748b;
      padding-top: 8px;
    }
    .footer {
      background: #f8fafc;
      padding: 14px 30px;
      text-align: center;
      font-size: 11px;
      color: #64748b;
      border-top: 1px solid #e2e8f0;
    }
    @media print {
      body { background: #ffffff; padding: 0; }
      .doc { border: none; }
    }
  </style>
</head>
<body>
  <div class="doc">
    <div class="header">
      <div>
        <h1>Consultorio Odontológico Dr. Yorman Cerón</h1>
        <p>${escapeHtml(input.branchName || "Sede Principal")} · Fecha: ${escapeHtml(issueDate)}</p>
      </div>
      <div class="doc-tag">${escapeHtml(input.title)}</div>
    </div>
    <div class="content">
      <div class="patient-box">
        <div><strong>Paciente:</strong> ${escapeHtml(input.patientName)}</div>
        <div><strong>Documento:</strong> ${escapeHtml(input.patientDocument)}</div>
        ${input.patientBirthDate ? `<div><strong>Fecha Nac.:</strong> ${escapeHtml(input.patientBirthDate)}</div>` : ""}
        ${input.patientPhone ? `<div><strong>Teléfono:</strong> ${escapeHtml(input.patientPhone)}</div>` : ""}
        ${input.dentistName ? `<div><strong>Odontólogo Tratante:</strong> Dr(a). ${escapeHtml(input.dentistName)}</div>` : ""}
      </div>

      ${
        hasAlert
          ? `<div class="alert-box"><strong>⚠️ ALERTA DE ALERGIAS REPORTADAS:</strong> ${escapeHtml(input.allergies || "")}</div>`
          : ""
      }

      <div class="section-title">${escapeHtml(input.bodyTitle || input.title)}</div>
      <div class="body-text">${escapeHtml(input.bodyContent)}</div>

      ${
        input.recommendations && input.recommendations.trim()
          ? `<div class="section-title">Indicaciones y Recomendaciones</div>
             <div class="body-text" style="min-height: 80px;">${escapeHtml(input.recommendations)}</div>`
          : ""
      }

      <div class="signatures">
        <div class="sig-line">
          <strong>${escapeHtml(input.dentistName ? `Dr(a). ${input.dentistName}` : "Firma y Sello del Odontólogo")}</strong><br/>
          Profesional Tratante
        </div>
        <div class="sig-line">
          <strong>${escapeHtml(input.patientName)}</strong><br/>
          CC / Doc: ${escapeHtml(input.patientDocument)}
        </div>
      </div>
    </div>
    <div class="footer">
      Documento clínico generado electrónicamente · Consultorio Odontológico Dr. Yorman Cerón
    </div>
  </div>
  <script>
    window.onload = function() {
      window.focus();
      window.print();
    };
  </script>
</body>
</html>`

  printWindow.document.open()
  printWindow.document.write(html)
  printWindow.document.close()
}
