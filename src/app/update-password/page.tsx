import { AuthCard } from "@/components/auth-card"
import { UpdatePasswordForm } from "@/components/auth-forms"

export default function UpdatePasswordPage() {
  return (
    <AuthCard
      title="Choose a new password"
      subtitle="Use at least 8 characters."
      footer={<p>After saving, you’ll return to your lists.</p>}
    >
      <UpdatePasswordForm />
    </AuthCard>
  )
}
