import { Suspense } from "react"
import { redirect } from "next/navigation"
import { connection } from "next/server"
import { createClient } from "@/lib/supabase/server"

async function HomeRedirect() {
  await connection()
  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  redirect(data?.claims ? "/lists" : "/login")
  return null
}

export default function HomePage() {
  return (
    <Suspense fallback={<p className="p-8">Loading…</p>}>
      <HomeRedirect />
    </Suspense>
  )
}
