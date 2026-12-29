"use client"

import { useActionState } from "react"
import {
  login,
  requestPasswordReset,
  signup,
  updatePassword,
  type AuthState,
} from "@/app/actions/auth"

const initialState: AuthState = {}

function FieldError({ message }: { message?: string }) {
  if (!message) return null
  return (
    <p className="mt-3 rounded-[14px] bg-marigold/70 px-3 py-2 text-sm text-ink" role="alert">
      {message}
    </p>
  )
}

function FieldSuccess({ message }: { message?: string }) {
  if (!message) return null
  return (
    <p className="mt-3 rounded-[14px] bg-mint/70 px-3 py-2 text-sm text-ink" role="status">
      {message}
    </p>
  )
}

export function LoginForm({ nextPath }: { nextPath: string }) {
  const [state, action, pending] = useActionState(login, initialState)

  return (
    <form action={action} className="space-y-4" noValidate>
      <input type="hidden" name="next" value={nextPath} />
      <div>
        <label htmlFor="email" className="mb-2 block text-sm font-medium">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          className="field"
          required
        />
      </div>
      <div>
        <label htmlFor="password" className="mb-2 block text-sm font-medium">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          className="field"
          required
        />
      </div>
      <FieldError message={state.error} />
      <button type="submit" className="pill-btn w-full px-5 py-3 font-medium" disabled={pending}>
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  )
}

export function SignupForm() {
  const [state, action, pending] = useActionState(signup, initialState)

  return (
    <form action={action} className="space-y-4" noValidate>
      <div>
        <label htmlFor="email" className="mb-2 block text-sm font-medium">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          className="field"
          required
        />
      </div>
      <div>
        <label htmlFor="password" className="mb-2 block text-sm font-medium">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          className="field"
          required
          minLength={8}
        />
      </div>
      <div>
        <label htmlFor="confirm" className="mb-2 block text-sm font-medium">
          Confirm password
        </label>
        <input
          id="confirm"
          name="confirm"
          type="password"
          autoComplete="new-password"
          className="field"
          required
          minLength={8}
        />
      </div>
      <FieldError message={state.error} />
      <FieldSuccess message={state.success} />
      <button type="submit" className="pill-btn w-full px-5 py-3 font-medium" disabled={pending}>
        {pending ? "Creating account…" : "Create account"}
      </button>
    </form>
  )
}

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState(requestPasswordReset, initialState)

  return (
    <form action={action} className="space-y-4" noValidate>
      <div>
        <label htmlFor="email" className="mb-2 block text-sm font-medium">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          className="field"
          required
        />
      </div>
      <FieldError message={state.error} />
      <FieldSuccess message={state.success} />
      <button type="submit" className="pill-btn w-full px-5 py-3 font-medium" disabled={pending}>
        {pending ? "Sending…" : "Send reset link"}
      </button>
    </form>
  )
}

export function UpdatePasswordForm() {
  const [state, action, pending] = useActionState(updatePassword, initialState)

  return (
    <form action={action} className="space-y-4" noValidate>
      <div>
        <label htmlFor="password" className="mb-2 block text-sm font-medium">
          New password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          className="field"
          required
          minLength={8}
        />
      </div>
      <div>
        <label htmlFor="confirm" className="mb-2 block text-sm font-medium">
          Confirm password
        </label>
        <input
          id="confirm"
          name="confirm"
          type="password"
          autoComplete="new-password"
          className="field"
          required
          minLength={8}
        />
      </div>
      <FieldError message={state.error} />
      <button type="submit" className="pill-btn w-full px-5 py-3 font-medium" disabled={pending}>
        {pending ? "Saving…" : "Update password"}
      </button>
    </form>
  )
}
