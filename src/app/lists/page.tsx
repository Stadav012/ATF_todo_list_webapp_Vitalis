import { Suspense } from "react"
import Link from "next/link"
import { AppHeader } from "@/components/app-header"
import { CreateListForm } from "@/components/create-list-form"
import { requireUser } from "@/lib/auth"
import { countOpenItems } from "@/lib/items"

async function ListsContent() {
  const { supabase, userId, email } = await requireUser()

  const { data: lists, error } = await supabase
    .from("lists")
    .select("id, name, owner_id, items(done)")
    .order("updated_at", { ascending: false })

  if (error) {
    throw new Error("Could not load lists.")
  }

  return (
    <>
      <AppHeader email={email} />
      <main className="mx-auto flex w-full max-w-[1280px] flex-1 flex-col gap-8 px-4 py-10 sm:px-6">
        <div>
          <h1 className="font-serif text-4xl tracking-tight sm:text-5xl">Your lists</h1>
          <p className="mt-3 max-w-xl text-graphite">
            Create a list, add items, and tick them off. Shared lists appear here too.
          </p>
        </div>
        <CreateListForm />
        {lists && lists.length > 0 ? (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {lists.map((list) => {
              const items = Array.isArray(list.items) ? list.items : []
              const openCount = countOpenItems(items)
              const shared = list.owner_id !== userId
              return (
                <li key={list.id}>
                  <Link
                    href={`/lists/${list.id}`}
                    className="card-surface block p-6 transition hover:-translate-y-0.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <h2 className="font-serif text-2xl tracking-tight">{list.name}</h2>
                      {shared ? (
                        <span className="rounded-full bg-periwinkle px-3 py-1 text-xs font-medium text-ink">
                          Shared
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-4 text-sm text-graphite">
                      {openCount} open {openCount === 1 ? "item" : "items"}
                    </p>
                  </Link>
                </li>
              )
            })}
          </ul>
        ) : (
          <section className="card-surface p-8 text-center">
            <h2 className="font-serif text-3xl tracking-tight">No lists yet</h2>
            <p className="mt-3 text-graphite">
              Name your first list above. You can add items as soon as it opens.
            </p>
          </section>
        )}
      </main>
    </>
  )
}

export default function ListsPage() {
  return (
    <Suspense fallback={<p className="p-8">Loading your lists…</p>}>
      <ListsContent />
    </Suspense>
  )
}
