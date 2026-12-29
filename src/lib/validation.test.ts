import { describe, expect, it } from "vitest"
import {
  authErrorMessage,
  validateEmail,
  validateItemText,
  validateListName,
  validatePassword,
} from "@/lib/validation"

describe("validation", () => {
  it("rejects empty and invalid emails", () => {
    expect(validateEmail("")).toBe("Enter your email address.")
    expect(validateEmail("not-an-email")).toBe("Enter a valid email address.")
    expect(validateEmail("judge@example.com")).toBeNull()
  })

  it("requires a password of at least 8 characters", () => {
    expect(validatePassword("")).toBe("Enter a password.")
    expect(validatePassword("short")).toBe("Password must be at least 8 characters.")
    expect(validatePassword("longenough")).toBeNull()
  })

  it("requires list names and item text", () => {
    expect(validateListName("   ")).toBe("Enter a list name.")
    expect(validateItemText("")).toBe("Enter an item.")
    expect(validateListName("Groceries")).toBeNull()
    expect(validateItemText("Milk")).toBeNull()
  })

  it("maps auth errors to clear messages", () => {
    expect(authErrorMessage("Invalid login credentials")).toBe(
      "That email or password is incorrect.",
    )
    expect(authErrorMessage("User already registered")).toBe(
      "An account with that email already exists.",
    )
    expect(authErrorMessage("email rate limit exceeded")).toBe(
      "Too many emails were sent. Wait a few minutes and try again.",
    )
  })
})
