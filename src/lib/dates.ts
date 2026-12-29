export function todayIsoDate(now = new Date()) {
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, "0")
  const day = String(now.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

export function isOverdue(dueDate: string | null, done: boolean, today = todayIsoDate()) {
  if (!dueDate || done) return false
  return dueDate < today
}

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
]

export function formatDueDate(dueDate: string) {
  const [year, month, day] = dueDate.split("-").map(Number)
  const label = MONTHS[month - 1]
  if (!year || !label || !day) return dueDate
  return `${label} ${day}, ${year}`
}
