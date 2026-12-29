"use server"

import { refresh, revalidatePath } from "next/cache"
import { requireUser } from "@/lib/auth"
import type { Tables } from "@/lib/database.types"
import { validateItemText } from "@/lib/validation"

export type ActionState = {
  error?: string
  item?: Tables<"items">
}

function parseDueDate(value: FormDataEntryValue | null) {
  const raw = String(value ?? "").trim()
  if (!raw) return null
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) return undefined
  return raw
}

export async function addItem(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const listId = String(formData.get("listId") ?? "")
  const text = String(formData.get("text") ?? "")
  const dueDate = parseDueDate(formData.get("dueDate"))
  const textError = validateItemText(text)
  if (textError) return { error: textError }
  if (dueDate === undefined) return { error: "Enter a valid due date." }

  const { supabase } = await requireUser()
  const { data: last } = await supabase
    .from("items")
    .select("position")
    .eq("list_id", listId)
    .order("position", { ascending: false })
    .limit(1)
    .maybeSingle()

  const { data, error } = await supabase
    .from("items")
    .insert({
      list_id: listId,
      text: text.trim(),
      due_date: dueDate,
      position: (last?.position ?? -1) + 1,
    })
    .select("*")
    .single()

  if (error || !data) return { error: "Could not add that item." }

  revalidatePath(`/lists/${listId}`)
  revalidatePath("/lists")
  refresh()
  return { item: data }
}

export async function updateItem(formData: FormData) {
  const itemId = String(formData.get("itemId") ?? "")
  const listId = String(formData.get("listId") ?? "")
  const text = String(formData.get("text") ?? "")
  const dueDate = parseDueDate(formData.get("dueDate"))
  const textError = validateItemText(text)
  if (textError || dueDate === undefined) {
    throw new Error(textError ?? "Enter a valid due date.")
  }

  const { supabase } = await requireUser()
  const { error } = await supabase
    .from("items")
    .update({ text: text.trim(), due_date: dueDate })
    .eq("id", itemId)

  if (error) throw new Error("Could not update that item.")

  revalidatePath(`/lists/${listId}`)
  refresh()
}

export async function toggleItem(formData: FormData) {
  const itemId = String(formData.get("itemId") ?? "")
  const listId = String(formData.get("listId") ?? "")
  const done = String(formData.get("done") ?? "") === "true"

  const { supabase } = await requireUser()
  const { error } = await supabase.from("items").update({ done }).eq("id", itemId)
  if (error) throw new Error("Could not update that item.")

  revalidatePath(`/lists/${listId}`)
  revalidatePath("/lists")
  refresh()
}

export async function deleteItem(formData: FormData) {
  const itemId = String(formData.get("itemId") ?? "")
  const listId = String(formData.get("listId") ?? "")

  const { supabase } = await requireUser()
  const { error } = await supabase.from("items").delete().eq("id", itemId)
  if (error) throw new Error("Could not delete that item.")

  revalidatePath(`/lists/${listId}`)
  revalidatePath("/lists")
  refresh()
}

export async function clearCompleted(formData: FormData) {
  const listId = String(formData.get("listId") ?? "")
  const { supabase } = await requireUser()
  const { error } = await supabase
    .from("items")
    .delete()
    .eq("list_id", listId)
    .eq("done", true)

  if (error) throw new Error("Could not clear completed items.")

  revalidatePath(`/lists/${listId}`)
  revalidatePath("/lists")
  refresh()
}

export async function reorderItems(listId: string, orderedIds: string[]) {
  const { supabase } = await requireUser()

  const updates = orderedIds.map((id, index) =>
    supabase.from("items").update({ position: index }).eq("id", id).eq("list_id", listId),
  )
  const results = await Promise.all(updates)
  if (results.some((result) => result.error)) {
    throw new Error("Could not reorder items.")
  }

  revalidatePath(`/lists/${listId}`)
  refresh()
}
