export type ItemFilter = "all" | "open" | "done"

export function filterItems<T extends { done: boolean }>(
  items: T[],
  filter: ItemFilter,
) {
  if (filter === "open") return items.filter((item) => !item.done)
  if (filter === "done") return items.filter((item) => item.done)
  return items
}

export function countOpenItems(items: { done: boolean }[]) {
  return items.filter((item) => !item.done).length
}

export function reorderById<T extends { id: string }>(
  items: T[],
  activeId: string,
  overId: string,
) {
  const oldIndex = items.findIndex((item) => item.id === activeId)
  const newIndex = items.findIndex((item) => item.id === overId)
  if (oldIndex < 0 || newIndex < 0 || oldIndex === newIndex) return items
  const next = [...items]
  const [moved] = next.splice(oldIndex, 1)
  next.splice(newIndex, 0, moved)
  return next
}
