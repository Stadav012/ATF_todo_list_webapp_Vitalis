import Link from "next/link"
import { AuthCard } from "@/components/auth-card"
import { SignupForm } from "@/components/auth-forms"

export default function SignupPage() {
  return (
    <AuthCard
      title="Start a list"
      subtitle="Create an account with your email and a password."
      footer={
        <p>
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-ink underline">
            Sign in
          </Link>
        </p>
      }
    >
      <SignupForm />
    </AuthCard>
  )
}
