import { describe, expect, it } from "vitest"
import { isOverdue } from "@/lib/dates"

describe("isOverdue", () => {
  it("highlights open items with a past due date", () => {
    expect(isOverdue("2026-12-01", false, "2026-12-29")).toBe(true)
  })

  it("does not treat done or future items as overdue", () => {
    expect(isOverdue("2026-12-01", true, "2026-12-29")).toBe(false)
    expect(isOverdue("2026-12-30", false, "2026-12-29")).toBe(false)
    expect(isOverdue(null, false, "2026-12-29")).toBe(false)
  })
})
