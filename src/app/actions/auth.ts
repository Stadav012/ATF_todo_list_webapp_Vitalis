"use server"

import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import {
  authErrorMessage,
  normalizeEmail,
  validateEmail,
  validatePassword,
} from "@/lib/validation"

export type AuthState = {
  error?: string
  success?: string
}

export async function login(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const email = String(formData.get("email") ?? "")
  const password = String(formData.get("password") ?? "")
  const next = String(formData.get("next") ?? "/lists")

  const emailError = validateEmail(email)
  if (emailError) return { error: emailError }
  if (!password) return { error: "Enter your password." }

  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword({
    email: normalizeEmail(email),
    password,
  })

  if (error) return { error: authErrorMessage(error.message) }

  redirect(next.startsWith("/") ? next : "/lists")
}

export async function signup(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const email = String(formData.get("email") ?? "")
  const password = String(formData.get("password") ?? "")
  const confirm = String(formData.get("confirm") ?? "")

  const emailError = validateEmail(email)
  if (emailError) return { error: emailError }
  const passwordError = validatePassword(password)
  if (passwordError) return { error: passwordError }
  if (password !== confirm) return { error: "Passwords do not match." }

  const supabase = await createClient()
  const origin = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
  const { data, error } = await supabase.auth.signUp({
    email: normalizeEmail(email),
    password,
    options: {
      emailRedirectTo: `${origin}/auth/callback`,
    },
  })

  if (error) return { error: authErrorMessage(error.message) }

  if (data.user && (data.user.identities?.length ?? 0) === 0) {
    return { error: "An account with that email already exists." }
  }

  if (data.session) {
    redirect("/lists")
  }

  return {
    success:
      "Account created. Check your email to confirm your address, then sign in.",
  }
}

export async function logout() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect("/login")
}

export async function requestPasswordReset(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const email = String(formData.get("email") ?? "")
  const emailError = validateEmail(email)
  if (emailError) return { error: emailError }

  const supabase = await createClient()
  const origin = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
  const { error } = await supabase.auth.resetPasswordForEmail(
    normalizeEmail(email),
    { redirectTo: `${origin}/auth/callback?next=/update-password` },
  )

  if (error) return { error: authErrorMessage(error.message) }

  return {
    success: "If that email is registered, a reset link is on its way.",
  }
}

export async function updatePassword(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const password = String(formData.get("password") ?? "")
  const confirm = String(formData.get("confirm") ?? "")
  const passwordError = validatePassword(password)
  if (passwordError) return { error: passwordError }
  if (password !== confirm) return { error: "Passwords do not match." }

  const supabase = await createClient()
  const { error } = await supabase.auth.updateUser({ password })
  if (error) return { error: authErrorMessage(error.message) }

  redirect("/lists")
}
