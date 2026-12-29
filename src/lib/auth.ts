import { redirect } from "next/navigation"
import { connection } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function requireUser() {
  await connection()
  const supabase = await createClient()
  const { data, error } = await supabase.auth.getClaims()
  const claims = data?.claims
  const userId = typeof claims?.sub === "string" ? claims.sub : null

  if (error || !userId) {
    redirect("/login")
  }

  return {
    supabase,
    userId,
    email: typeof claims?.email === "string" ? claims.email : "",
  }
}
