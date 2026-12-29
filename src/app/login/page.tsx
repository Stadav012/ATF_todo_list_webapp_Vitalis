import { Suspense } from "react"
import Link from "next/link"
import { AuthCard } from "@/components/auth-card"
import { LoginForm } from "@/components/auth-forms"

async function LoginContent({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>
}) {
  const params = await searchParams
  const nextPath = params.next?.startsWith("/") ? params.next : "/lists"

  return (
    <AuthCard
      title="Welcome back"
      subtitle="Sign in to open your lists."
      footer={
        <p>
          New here?{" "}
          <Link href="/signup" className="font-medium text-ink underline">
            Create an account
          </Link>
          {" · "}
          <Link href="/forgot-password" className="font-medium text-ink underline">
            Forgot password
          </Link>
        </p>
      }
    >
      {params.error ? (
        <p className="mb-4 rounded-[14px] bg-marigold/70 px-3 py-2 text-sm" role="alert">
          Sign-in could not be completed. Try again.
        </p>
      ) : null}
      <LoginForm nextPath={nextPath} />
    </AuthCard>
  )
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>
}) {
  return (
    <Suspense fallback={<p className="p-8">Loading…</p>}>
      <LoginContent searchParams={searchParams} />
    </Suspense>
  )
}
