"use client"

const DIRECTION = new Set(["row", "column", "row-reverse", "column-reverse"])
const JUSTIFY = new Set(["flex-start", "flex-end", "center", "space-between", "space-around", "space-evenly"])
const ALIGN = new Set(["stretch", "flex-start", "flex-end", "center", "baseline"])

/** A live flex container. Used by the Flexbox alignment note. */
export function FlexDemo({ source }: { source: string }) {
  let direction = "row"
  let justify = "flex-start"
  let align = "stretch"
  let height = 120
  const items: { label: string; grow: number; self?: string }[] = []
  for (const raw of source.split("\n")) {
    const line = raw.trim()
    if (!line || line.startsWith("#")) continue
    const kv = line.match(/^(direction|justify|align|height)\s*:\s*(.+)$/i)
    if (kv) {
      const key = kv[1].toLowerCase()
      const value = kv[2].trim().toLowerCase()
      if (key === "direction" && DIRECTION.has(value)) direction = value
      else if (key === "justify" && JUSTIFY.has(value)) justify = value
      else if (key === "align" && ALIGN.has(value)) align = value
      else if (key === "height") height = Math.min(220, Math.max(72, Number(value) || 120))
      continue
    }
    const extra = line.match(/^(.+?)\s+(?:grow:\s*(\d+))?\s*(?:self:\s*(flex-start|flex-end|center|stretch))?\s*$/i)
    if (extra && (extra[2] || extra[3])) items.push({ label: extra[1].trim(), grow: Number(extra[2] || 0), self: extra[3]?.toLowerCase() })
    else items.push({ label: line, grow: 0 })
  }
  if (!items.length) items.push({ label: "One", grow: 0 }, { label: "Two", grow: 0 }, { label: "Three", grow: 0 })
  return <div className="flex-demo" style={{ flexDirection: direction as "row", justifyContent: justify, alignItems: align, height }}>
    {items.map((item, i) => <span key={i} className="flex-demo-item" style={{ flexGrow: item.grow, alignSelf: item.self }}>{item.label}</span>)}
  </div>
}
