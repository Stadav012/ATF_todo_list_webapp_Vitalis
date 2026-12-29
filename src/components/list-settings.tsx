"use client"

import { useRouter } from "next/navigation"
import { useActionState, useState } from "react"
import { deleteList, renameList, shareList, unshareList, type ActionState } from "@/app/actions/lists"

const initialState: ActionState = {}

type Share = {
  user_id: string
  email: string
}

export function ListSettings({
  listId,
  name,
  isOwner,
  shares,
}: {
  listId: string
  name: string
  isOwner: boolean
  shares: Share[]
}) {
  const router = useRouter()
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [renameState, renameAction, renaming] = useActionState(
    async (prev: ActionState, formData: FormData) => {
      const result = await renameList(prev, formData)
      if (result.success) router.refresh()
      return result
    },
    initialState,
  )
  const [shareState, shareAction, sharing] = useActionState(
    async (prev: ActionState, formData: FormData) => {
      const result = await shareList(prev, formData)
      if (result.success) router.refresh()
      return result
    },
    initialState,
  )

  if (!isOwner) {
    return (
      <p className="text-sm text-graphite">
        This list was shared with you. You can add, edit, and complete items.
      </p>
    )
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <form action={renameAction} className="card-surface space-y-3 p-5">
        <input type="hidden" name="listId" value={listId} />
        <label htmlFor="rename-list" className="block text-sm font-medium">
          Rename list
        </label>
        <input
          id="rename-list"
          name="name"
          defaultValue={name}
          className="field"
          required
          maxLength={120}
        />
        {renameState.error ? (
          <p className="text-sm text-papaya" role="alert">
            {renameState.error}
          </p>
        ) : null}
        {renameState.success ? (
          <p className="text-sm text-graphite" role="status">
            {renameState.success}
          </p>
        ) : null}
        <button type="submit" className="ghost-btn px-4 py-2 text-sm font-medium" disabled={renaming}>
          {renaming ? "Saving…" : "Save name"}
        </button>
      </form>

      <div className="card-surface space-y-3 p-5">
        <form action={shareAction} className="space-y-3">
          <input type="hidden" name="listId" value={listId} />
          <label htmlFor="share-email" className="block text-sm font-medium">
            Share with another account
          </label>
          <input
            id="share-email"
            name="email"
            type="email"
            className="field"
            placeholder="friend@example.com"
            required
          />
          {shareState.error ? (
            <p className="text-sm text-papaya" role="alert">
              {shareState.error}
            </p>
          ) : null}
          {shareState.success ? (
            <p className="text-sm text-graphite" role="status">
              {shareState.success}
            </p>
          ) : null}
          <button type="submit" className="ghost-btn px-4 py-2 text-sm font-medium" disabled={sharing}>
            {sharing ? "Sharing…" : "Share list"}
          </button>
        </form>
        {shares.length > 0 ? (
          <ul className="space-y-2">
            {shares.map((share) => (
              <li key={share.user_id} className="flex items-center justify-between gap-3 text-sm">
                <span>{share.email}</span>
                <form
                  action={async (formData) => {
                    await unshareList(formData)
                    router.refresh()
                  }}
                >
                  <input type="hidden" name="listId" value={listId} />
                  <input type="hidden" name="userId" value={share.user_id} />
                  <button type="submit" className="underline">
                    Remove
                  </button>
                </form>
              </li>
            ))}
          </ul>
        ) : null}

        {!confirmDelete ? (
          <button
            type="button"
            className="text-sm font-medium text-papaya underline"
            onClick={() => setConfirmDelete(true)}
          >
            Delete list
          </button>
        ) : (
          <form action={deleteList} className="rounded-[14px] bg-marigold/60 p-3">
            <input type="hidden" name="listId" value={listId} />
            <p className="text-sm">Delete this list and all of its items?</p>
            <div className="mt-3 flex gap-2">
              <button type="submit" className="pill-btn px-4 py-2 text-sm">
                Yes, delete
              </button>
              <button
                type="button"
                className="ghost-btn px-4 py-2 text-sm"
                onClick={() => setConfirmDelete(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
