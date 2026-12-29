"use server"

import { refresh, revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { requireUser } from "@/lib/auth"
import { normalizeEmail, validateEmail, validateListName } from "@/lib/validation"

export type ActionState = {
  error?: string
  success?: string
}

export async function createList(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const name = String(formData.get("name") ?? "")
  const nameError = validateListName(name)
  if (nameError) return { error: nameError }

  const { supabase, userId } = await requireUser()
  const { data, error } = await supabase
    .from("lists")
    .insert({ name: name.trim(), owner_id: userId })
    .select("id")
    .single()

  if (error || !data) return { error: "Could not create that list." }

  revalidatePath("/lists")
  redirect(`/lists/${data.id}`)
}

export async function renameList(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const listId = String(formData.get("listId") ?? "")
  const name = String(formData.get("name") ?? "")
  const nameError = validateListName(name)
  if (nameError) return { error: nameError }

  const { supabase } = await requireUser()
  const { error } = await supabase
    .from("lists")
    .update({ name: name.trim() })
    .eq("id", listId)

  if (error) return { error: "Could not rename that list." }

  revalidatePath("/lists")
  revalidatePath(`/lists/${listId}`)
  refresh()
  return { success: "List renamed." }
}

export async function deleteList(formData: FormData) {
  const listId = String(formData.get("listId") ?? "")
  const { supabase } = await requireUser()
  const { error } = await supabase.from("lists").delete().eq("id", listId)
  if (error) {
    throw new Error("Could not delete that list.")
  }
  revalidatePath("/lists")
  redirect("/lists")
}

export async function shareList(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const listId = String(formData.get("listId") ?? "")
  const email = String(formData.get("email") ?? "")
  const emailError = validateEmail(email)
  if (emailError) return { error: emailError }

  const { supabase } = await requireUser()
  const { error } = await supabase.rpc("share_list_with_email", {
    p_list_id: listId,
    p_email: normalizeEmail(email),
  })

  if (error) {
    return { error: error.message || "Could not share that list." }
  }

  revalidatePath(`/lists/${listId}`)
  refresh()
  return { success: "List shared." }
}

export async function unshareList(formData: FormData) {
  const listId = String(formData.get("listId") ?? "")
  const userId = String(formData.get("userId") ?? "")
  const { supabase } = await requireUser()
  const { error } = await supabase.rpc("unshare_list", {
    p_list_id: listId,
    p_user_id: userId,
  })
  if (error) {
    throw new Error(error.message || "Could not remove that share.")
  }
  revalidatePath(`/lists/${listId}`)
  revalidatePath("/lists")
  refresh()
}
