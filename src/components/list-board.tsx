"use client"

import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  type DragEndEvent,
  useSensor,
  useSensors,
} from "@dnd-kit/core"
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { useRouter } from "next/navigation"
import {
  useActionState,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  useTransition,
} from "react"
import {
  addItem,
  clearCompleted,
  deleteItem,
  reorderItems,
  toggleItem,
  updateItem,
  type ActionState,
} from "@/app/actions/items"
import { formatDueDate, isOverdue } from "@/lib/dates"
import { countOpenItems, filterItems, type ItemFilter } from "@/lib/items"
import type { Tables } from "@/lib/database.types"

type Item = Tables<"items">

const initialState: ActionState = {}

function useIsClient() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  )
}

function SortableItem({
  item,
  onToggle,
  onDelete,
  onUpdate,
}: {
  item: Item
  onToggle: (itemId: string, done: boolean) => Promise<void>
  onDelete: (itemId: string) => Promise<void>
  onUpdate: (itemId: string, text: string, dueDate: string) => Promise<void>
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: item.id })
  const isClient = useIsClient()
  const [editing, setEditing] = useState(false)
  const overdue = isOverdue(item.due_date, item.done)

  return (
    <li
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
      className={`rounded-[16px] border border-ash bg-card p-4 ${
        isDragging ? "opacity-70 shadow-md" : ""
      } ${overdue ? "border-papaya" : ""}`}
    >
      <div className="flex items-start gap-3">
        <button
          type="button"
          className="ghost-btn mt-1 px-2 py-1 text-xs"
          aria-label={`Reorder ${item.text}`}
          {...(isClient ? attributes : {})}
          {...(isClient ? listeners : {})}
        >
          Drag
        </button>
        <button
          type="button"
          className={`mt-1 flex h-6 w-6 items-center justify-center rounded-full border ${
            item.done ? "border-ink bg-mint" : "border-ash bg-canvas"
          }`}
          aria-label={item.done ? `Mark ${item.text} as not done` : `Mark ${item.text} as done`}
          onClick={() => {
            void onToggle(item.id, !item.done)
          }}
        >
          {item.done ? "✓" : ""}
        </button>
        <div className="min-w-0 flex-1">
          {editing ? (
            <form
              action={async (formData) => {
                await onUpdate(
                  item.id,
                  String(formData.get("text") ?? ""),
                  String(formData.get("dueDate") ?? ""),
                )
                setEditing(false)
              }}
              className="space-y-2"
            >
              <label className="sr-only" htmlFor={`edit-${item.id}`}>
                Edit item text
              </label>
              <input
                id={`edit-${item.id}`}
                name="text"
                defaultValue={item.text}
                className="field"
                required
              />
              <label className="sr-only" htmlFor={`due-${item.id}`}>
                Due date
              </label>
              <input
                id={`due-${item.id}`}
                name="dueDate"
                type="date"
                defaultValue={item.due_date ?? ""}
                className="field"
              />
              <div className="flex gap-2">
                <button type="submit" className="pill-btn px-3 py-2 text-sm">
                  Save
                </button>
                <button
                  type="button"
                  className="ghost-btn px-3 py-2 text-sm"
                  onClick={() => setEditing(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <>
              <p className={`text-base ${item.done ? "text-stone line-through" : ""}`}>
                {item.text}
              </p>
              {item.due_date ? (
                <p className={`mt-1 text-sm ${overdue ? "font-medium text-papaya" : "text-graphite"}`}>
                  {overdue ? "Overdue · " : "Due "}
                  {formatDueDate(item.due_date)}
                </p>
              ) : null}
            </>
          )}
        </div>
        {!editing ? (
          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              className="ghost-btn px-3 py-2 text-sm"
              onClick={() => setEditing(true)}
            >
              Edit
            </button>
            <button
              type="button"
              className="ghost-btn px-3 py-2 text-sm"
              onClick={() => {
                void onDelete(item.id)
              }}
            >
              Delete
            </button>
          </div>
        ) : null}
      </div>
    </li>
  )
}

export function ListBoard({
  listId,
  items: initialItems,
}: {
  listId: string
  items: Item[]
}) {
  const router = useRouter()
  const [items, setItems] = useState(initialItems)
  const [syncedItems, setSyncedItems] = useState(initialItems)
  const [filter, setFilter] = useState<ItemFilter>("all")
  const [state, action, pending] = useActionState(addItem, initialState)
  const [, startTransition] = useTransition()
  const appliedItemId = useRef<string | null>(null)
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  if (initialItems !== syncedItems) {
    setSyncedItems(initialItems)
    setItems(initialItems)
  }

  useEffect(() => {
    if (!state.item || appliedItemId.current === state.item.id) return
    appliedItemId.current = state.item.id
    setItems((current) =>
      current.some((item) => item.id === state.item?.id)
        ? current
        : [...current, state.item as Item],
    )
    router.refresh()
  }, [router, state.item])

  const visibleItems = useMemo(() => filterItems(items, filter), [items, filter])
  const openCount = countOpenItems(items)
  const doneCount = items.length - openCount

  async function handleToggle(itemId: string, done: boolean) {
    setItems((current) =>
      current.map((item) => (item.id === itemId ? { ...item, done } : item)),
    )
    const formData = new FormData()
    formData.set("itemId", itemId)
    formData.set("listId", listId)
    formData.set("done", done ? "true" : "false")
    await toggleItem(formData)
    router.refresh()
  }

  async function handleDelete(itemId: string) {
    setItems((current) => current.filter((item) => item.id !== itemId))
    const formData = new FormData()
    formData.set("itemId", itemId)
    formData.set("listId", listId)
    await deleteItem(formData)
    router.refresh()
  }

  async function handleUpdate(itemId: string, text: string, dueDate: string) {
    setItems((current) =>
      current.map((item) =>
        item.id === itemId
          ? { ...item, text: text.trim(), due_date: dueDate || null }
          : item,
      ),
    )
    const formData = new FormData()
    formData.set("itemId", itemId)
    formData.set("listId", listId)
    formData.set("text", text)
    formData.set("dueDate", dueDate)
    await updateItem(formData)
    router.refresh()
  }

  async function handleClearCompleted() {
    setItems((current) => current.filter((item) => !item.done))
    const formData = new FormData()
    formData.set("listId", listId)
    await clearCompleted(formData)
    router.refresh()
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const oldIndex = items.findIndex((item) => item.id === active.id)
    const newIndex = items.findIndex((item) => item.id === over.id)
    if (oldIndex < 0 || newIndex < 0) return
    const next = arrayMove(items, oldIndex, newIndex)
    setItems(next)
    startTransition(() => {
      void reorderItems(
        listId,
        next.map((item) => item.id),
      ).then(() => router.refresh())
    })
  }

  return (
    <section className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-graphite">
          {openCount} open {openCount === 1 ? "item" : "items"}
        </p>
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter items">
          {(["all", "open", "done"] as const).map((value) => (
            <button
              key={value}
              type="button"
              role="tab"
              aria-selected={filter === value}
              className={`rounded-full px-4 py-2 text-sm font-medium ${
                filter === value ? "bg-ink text-canvas" : "ghost-btn"
              }`}
              onClick={() => setFilter(value)}
            >
              {value === "all" ? "All" : value === "open" ? "Open" : "Done"}
            </button>
          ))}
          {doneCount > 0 ? (
            <button
              type="button"
              className="ghost-btn px-4 py-2 text-sm font-medium"
              onClick={() => {
                void handleClearCompleted()
              }}
            >
              Clear completed
            </button>
          ) : null}
        </div>
      </div>

      <form action={action} className="card-surface grid gap-3 p-5 sm:grid-cols-[1fr_auto_auto]">
        <input type="hidden" name="listId" value={listId} />
        <div>
          <label htmlFor="item-text" className="mb-2 block text-sm font-medium">
            Add an item
          </label>
          <input
            id="item-text"
            name="text"
            className="field"
            placeholder="Buy oat milk"
            required
            maxLength={500}
          />
        </div>
        <div>
          <label htmlFor="item-due" className="mb-2 block text-sm font-medium">
            Due date
          </label>
          <input id="item-due" name="dueDate" type="date" className="field" />
        </div>
        <div className="flex items-end">
          <button type="submit" className="pill-btn w-full px-5 py-3 font-medium" disabled={pending}>
            {pending ? "Adding…" : "Add item"}
          </button>
        </div>
        {state.error ? (
          <p className="text-sm text-papaya sm:col-span-3" role="alert">
            {state.error}
          </p>
        ) : null}
      </form>

      {visibleItems.length === 0 ? (
        <p className="card-surface p-6 text-graphite">
          {items.length === 0
            ? "No items yet. Add the first one above."
            : "Nothing matches this filter."}
        </p>
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext
            items={visibleItems.map((item) => item.id)}
            strategy={verticalListSortingStrategy}
          >
            <ul className="space-y-3">
              {visibleItems.map((item) => (
                <SortableItem
                  key={item.id}
                  item={item}
                  onToggle={handleToggle}
                  onDelete={handleDelete}
                  onUpdate={handleUpdate}
                />
              ))}
            </ul>
          </SortableContext>
        </DndContext>
      )}
    </section>
  )
}
