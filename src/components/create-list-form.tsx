"use client"

import { useActionState } from "react"
import { createList, type ActionState } from "@/app/actions/lists"

const initialState: ActionState = {}

export function CreateListForm() {
  const [state, action, pending] = useActionState(createList, initialState)

  return (
    <form action={action} className="card-surface flex flex-col gap-3 p-5 sm:flex-row sm:items-end">
      <div className="flex-1">
        <label htmlFor="list-name" className="mb-2 block text-sm font-medium">
          New list
        </label>
        <input
          id="list-name"
          name="name"
          className="field"
          placeholder="Weekend errands"
          required
          maxLength={120}
        />
        {state.error ? (
          <p className="mt-2 text-sm text-papaya" role="alert">
            {state.error}
          </p>
        ) : null}
      </div>
      <button type="submit" className="pill-btn px-5 py-3 font-medium" disabled={pending}>
        {pending ? "Creating…" : "Create list"}
      </button>
    </form>
  )
}
