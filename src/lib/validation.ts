export function normalizeEmail(value: string) {
  return value.trim().toLowerCase()
}

export function validateEmail(value: string) {
  const email = normalizeEmail(value)
  if (!email) return "Enter your email address."
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return "Enter a valid email address."
  }
  return null
}

export function validatePassword(value: string) {
  if (!value) return "Enter a password."
  if (value.length < 8) return "Password must be at least 8 characters."
  return null
}

export function validateListName(value: string) {
  const name = value.trim()
  if (!name) return "Enter a list name."
  if (name.length > 120) return "List names can be up to 120 characters."
  return null
}

export function validateItemText(value: string) {
  const text = value.trim()
  if (!text) return "Enter an item."
  if (text.length > 500) return "Items can be up to 500 characters."
  return null
}

export function authErrorMessage(message: string | undefined) {
  const text = (message ?? "").toLowerCase()
  if (text.includes("invalid login credentials")) {
    return "That email or password is incorrect."
  }
  if (text.includes("already registered") || text.includes("already been registered")) {
    return "An account with that email already exists."
  }
  if (text.includes("email not confirmed")) {
    return "Confirm your email address before signing in."
  }
  if (text.includes("rate limit")) {
    return "Too many emails were sent. Wait a few minutes and try again."
  }
  if (text.includes("password")) {
    return message ?? "Check your password and try again."
  }
  return message || "Something went wrong. Please try again."
}
