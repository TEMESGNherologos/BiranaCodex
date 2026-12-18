import { bookById } from "../../lib/data"
import type { Passage } from "./types"

export function refLabel(p: Passage): string {
  const b = bookById(p.book)
  const name = b?.name ?? p.book
  if (!p.v1) return `${name} ${p.ch}`
  if (p.v2 && p.v2 !== p.v1) return `${name} ${p.ch}:${p.v1}–${p.v2}`
  return `${name} ${p.ch}:${p.v1}`
}
