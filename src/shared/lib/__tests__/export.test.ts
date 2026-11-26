import { describe, it, expect } from "vitest"
import { buildWhatsAppReminderUrl } from "../export"

describe("export & clinical utilities", () => {
  describe("buildWhatsAppReminderUrl", () => {
    it("1. returns null when phone is empty or invalid", () => {
      expect(
        buildWhatsAppReminderUrl({
          phone: null,
          patientName: "Juan Pérez",
          startsAtIso: "2026-08-10T14:30:00.000Z",
        })
      ).toBeNull()

      expect(
        buildWhatsAppReminderUrl({
          phone: "123",
          patientName: "Juan Pérez",
          startsAtIso: "2026-08-10T14:30:00.000Z",
        })
      ).toBeNull()
    })

    it("2. normalizes 10-digit Colombian mobile numbers with 57 prefix and encodes clinical details", () => {
      const url = buildWhatsAppReminderUrl({
        phone: "300 123 4567",
        patientName: "María Gómez",
        startsAtIso: "2026-08-10T14:30:00.000Z",
        dentistName: "Yorman Cerón",
        branchName: "Sucursal Timbio",
        reason: "Limpieza ultrasónica",
      })

      expect(url).not.toBeNull()
      expect(url).toContain("https://wa.me/573001234567?text=")
      const decoded = decodeURIComponent(url!)
      expect(decoded).toContain("María Gómez")
      expect(decoded).toContain("Dr(a). Yorman Cerón")
      expect(decoded).toContain("Sucursal Timbio")
      expect(decoded).toContain("Limpieza ultrasónica")
    })
  })
})
