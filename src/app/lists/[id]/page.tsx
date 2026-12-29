import { Suspense } from "react"
import Link from "next/link"
import { notFound } from "next/navigation"
import { AppHeader } from "@/components/app-header"
import { ListBoard } from "@/components/list-board"
import { ListSettings } from "@/components/list-settings"
import { requireUser } from "@/lib/auth"

async function ListDetailContent({ id }: { id: string }) {
  const { supabase, userId, email } = await requireUser()

  const { data: list } = await supabase
    .from("lists")
    .select("id, name, owner_id")
    .eq("id", id)
    .maybeSingle()

  if (!list) notFound()

  const { data: items } = await supabase
    .from("items")
    .select("*")
    .eq("list_id", id)
    .order("position", { ascending: true })
    .order("created_at", { ascending: true })

  const { data: shareRows } = await supabase
    .from("list_shares")
    .select("user_id")
    .eq("list_id", id)

  const shareIds = (shareRows ?? []).map((row) => row.user_id)
  const { data: profiles } =
    shareIds.length > 0
      ? await supabase.from("profiles").select("id, email").in("id", shareIds)
      : { data: [] as { id: string; email: string }[] }

  const shares = (shareRows ?? []).map((row) => ({
    user_id: row.user_id,
    email: profiles?.find((profile) => profile.id === row.user_id)?.email ?? "Shared user",
  }))

  return (
    <>
      <AppHeader email={email} />
      <main className="mx-auto flex w-full max-w-[1280px] flex-1 flex-col gap-8 px-4 py-10 sm:px-6">
        <div>
          <Link href="/lists" className="text-sm font-medium underline">
            Back to lists
          </Link>
          <h1 className="mt-3 font-serif text-4xl tracking-tight sm:text-5xl">{list.name}</h1>
        </div>
        <ListSettings
          listId={list.id}
          name={list.name}
          isOwner={list.owner_id === userId}
          shares={shares}
        />
        <ListBoard listId={list.id} items={items ?? []} />
      </main>
    </>
  )
}

async function ListDetailFromParams({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return <ListDetailContent id={id} />
}

export default function ListDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  return (
    <Suspense fallback={<p className="p-8">Loading list…</p>}>
      <ListDetailFromParams params={params} />
    </Suspense>
  )
}
