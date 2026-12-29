import { describe, expect, it } from "vitest"
import { countOpenItems, filterItems, reorderById } from "@/lib/items"

const items = [
  { id: "a", done: false },
  { id: "b", done: true },
  { id: "c", done: false },
]

describe("item helpers", () => {
  it("counts open items", () => {
    expect(countOpenItems(items)).toBe(2)
  })

  it("filters all, open, and done", () => {
    expect(filterItems(items, "all")).toHaveLength(3)
    expect(filterItems(items, "open").map((item) => item.id)).toEqual(["a", "c"])
    expect(filterItems(items, "done").map((item) => item.id)).toEqual(["b"])
  })

  it("reorders items by id", () => {
    expect(reorderById(items, "c", "a").map((item) => item.id)).toEqual([
      "c",
      "a",
      "b",
    ])
  })
})
