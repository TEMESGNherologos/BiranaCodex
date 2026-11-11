// Exporters for the document editor: Markdown, plain text, HTML and DOCX (via the `docx` library).
import type { DocSettings } from "../storage/docs-store"
import { PAGE_MM } from "../storage/docs-store"

type PM = { type?: string; text?: string; attrs?: Record<string, any>; marks?: { type: string; attrs?: Record<string, any> }[]; content?: PM[] }

export const download = (name: string, data: Blob | string, type = "text/plain") => {
  const a = document.createElement("a"); a.href = URL.createObjectURL(data instanceof Blob ? data : new Blob([data], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000)
}
export const safeName = (t: string) => (t || "document").replace(/[^\p{L}\p{N}_-]+/gu, "-").replace(/^-+|-+$/g, "") || "document"

// ---------------------------------------------------------------- Markdown
const inline = (n: PM): string => {
  if (n.type === "hardBreak") return "  \n"
  if (n.type === "image") return `![${n.attrs?.alt ?? ""}](${n.attrs?.src ?? ""})`
  let t = n.text ?? ""; if (!t) return ""
  for (const m of n.marks ?? []) {
    if (m.type === "code") t = "`" + t + "`"; else if (m.type === "bold") t = `**${t}**`; else if (m.type === "italic") t = `*${t}*`; else if (m.type === "strike") t = `~~${t}~~`
    else if (m.type === "link") t = `[${t}](${m.attrs?.href ?? ""})`
  }
  return t
}
const kids = (n: PM) => (n.content ?? []).map(inline).join("")
function block(n: PM, ind = ""): string {
  switch (n.type) {
    case "heading": return `${"#".repeat(n.attrs?.level ?? 1)} ${kids(n)}`
    case "paragraph": return ind + kids(n)
    case "blockquote": return (n.content ?? []).map(c => block(c)).join("\n\n").split("\n").map(l => `> ${l}`).join("\n")
    case "codeBlock": return "```" + (n.attrs?.language ?? "") + "\n" + (n.content ?? []).map(c => c.text ?? "").join("") + "\n```"
    case "horizontalRule": return "---"
    case "pageBreak": return "\n<!-- page break -->\n"
    case "bulletList": return (n.content ?? []).map(li => ind + "- " + (li.content ?? []).map((c, i) => (i ? "\n" + block(c, ind + "  ") : block(c).trimStart())).join("")).join("\n")
    case "orderedList": return (n.content ?? []).map((li, i) => ind + `${i + 1}. ` + (li.content ?? []).map((c, j) => (j ? "\n" + block(c, ind + "   ") : block(c).trimStart())).join("")).join("\n")
    case "taskList": return (n.content ?? []).map(li => ind + `- [${li.attrs?.checked ? "x" : " "}] ` + (li.content ?? []).map(c => block(c).trimStart()).join(" ")).join("\n")
    case "table": { const rows = (n.content ?? []).map(r => (r.content ?? []).map(c => (c.content ?? []).map(p => kids(p)).join(" ").replace(/\|/g, "\\|"))); if (!rows.length) return ""; const w = rows[0].length; return [rows[0], Array(w).fill("---"), ...rows.slice(1)].map(r => `| ${r.join(" | ")} |`).join("\n") }
    case "image": return `![${n.attrs?.alt ?? ""}](${n.attrs?.src ?? ""})`
    default: return (n.content ?? []).map(c => block(c)).join("\n\n")
  }
}
export const toMarkdown = (doc: unknown) => (doc as PM).content?.map(n => block(n)).join("\n\n").replace(/\n{3,}/g, "\n\n").trim() + "\n"

// ---------------------------------------------------------------- HTML
export const toHtmlFile = (title: string, bodyHtml: string, s: DocSettings) => {
  const [w, h] = PAGE_MM[s.size]; const [pw, ph] = s.orientation === "landscape" ? [h, w] : [w, h]
  const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;")
  return `<!doctype html><html><head><meta charset="utf-8"><title>${esc(title)}</title><style>@page{size:${pw}mm ${ph}mm;margin:${s.marginMm}mm}body{font-family:${s.font};line-height:1.5;max-width:${pw - 2 * s.marginMm}mm;margin:0 auto;padding:${s.marginMm}mm}table{border-collapse:collapse}td,th{border:1px solid #999;padding:4px 8px}blockquote{border-left:3px solid #999;margin-left:0;padding-left:12px;color:#555}.sw-page-break,div[data-type=page-break]{page-break-after:always}</style></head><body>${bodyHtml}</body></html>`
}

// ---------------------------------------------------------------- DOCX
const mm2tw = (mm: number) => Math.round(mm * 56.6929)
const dataUrlToBytes = (u: string) => { const [, b64] = u.split(","); const bin = atob(b64); const out = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i); return out }

export async function toDocxBlob(title: string, doc: unknown, s: DocSettings): Promise<Blob> {
  const D = await import("docx")
  const { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, Table, TableRow, TableCell, WidthType, ExternalHyperlink, PageBreak, Header, Footer, PageNumber, LevelFormat, BorderStyle, ShadingType, ImageRun, UnderlineType } = D
  const HEAD = [HeadingLevel.HEADING_1, HeadingLevel.HEADING_2, HeadingLevel.HEADING_3, HeadingLevel.HEADING_4, HeadingLevel.HEADING_5, HeadingLevel.HEADING_6]
  const ALIGN: Record<string, (typeof AlignmentType)[keyof typeof AlignmentType]> = { left: AlignmentType.LEFT, center: AlignmentType.CENTER, right: AlignmentType.RIGHT, justify: AlignmentType.JUSTIFIED }
  const fontOf = (css?: string) => css?.split(",")[0].replace(/['"]/g, "").trim()
  const runs = (n: PM, extra: Record<string, any> = {}): any[] => (n.content ?? []).flatMap((c): any[] => {
    if (c.type === "hardBreak") return [new TextRun({ break: 1 })]
    if (c.type === "image" && c.attrs?.src?.startsWith("data:")) { try { return [new ImageRun({ type: "png", data: dataUrlToBytes(c.attrs.src), transformation: { width: Math.min(560, c.attrs.width ?? 400), height: Math.min(560, c.attrs.height ?? 300) } } as any)] } catch { return [] } }
    if (c.type !== "text") return []
    const o: Record<string, any> = { text: c.text ?? "", ...extra }; let link: string | undefined
    for (const m of c.marks ?? []) {
      if (m.type === "bold") o.bold = true; else if (m.type === "italic") o.italics = true; else if (m.type === "strike") o.strike = true
      else if (m.type === "underline") o.underline = { type: UnderlineType.SINGLE }; else if (m.type === "superscript") o.superScript = true; else if (m.type === "subscript") o.subScript = true
      else if (m.type === "code") o.font = "Courier New"
      else if (m.type === "highlight") o.shading = { type: ShadingType.CLEAR, fill: (m.attrs?.color ?? "#fff59d").replace("#", "").slice(0, 6), color: "auto" }
      else if (m.type === "link") link = m.attrs?.href
      else if (m.type === "textStyle") { if (m.attrs?.color) o.color = String(m.attrs.color).replace("#", "").slice(0, 6); if (m.attrs?.fontFamily) o.font = fontOf(m.attrs.fontFamily); const fs = parseFloat(m.attrs?.fontSize ?? ""); if (fs) o.size = Math.round(fs * 1.5) }
    }
    const run = new TextRun(o); return link ? [new ExternalHyperlink({ link, children: [new TextRun({ ...o, style: "Hyperlink", color: "0563C1", underline: { type: UnderlineType.SINGLE } })] })] : [run]
  })
  const para = (n: PM, extra: Record<string, any> = {}, runExtra: Record<string, any> = {}) => new Paragraph({ children: runs(n, runExtra), alignment: ALIGN[n.attrs?.textAlign ?? ""], spacing: n.attrs?.lineHeight ? { line: Math.round(parseFloat(n.attrs.lineHeight) * 240) } : undefined, ...extra })
  const out: any[] = []
  const walk = (nodes: PM[], level = 0, ctx: { list?: "bullet" | "number" | "task" } = {}) => {
    for (const n of nodes) {
      switch (n.type) {
        case "heading": out.push(para(n, { heading: HEAD[Math.min(5, (n.attrs?.level ?? 1) - 1)] })); break
        case "paragraph": out.push(para(n, ctx.list ? { numbering: ctx.list === "number" ? { reference: "num", level: Math.min(level, 5) } : ctx.list === "bullet" ? { reference: "bul", level: Math.min(level, 5) } : undefined, indent: ctx.list === "task" ? { left: 360 + level * 360 } : undefined } : {})); break
        case "blockquote": for (const c of n.content ?? []) out.push(para(c, { indent: { left: 720 }, border: { left: { style: BorderStyle.SINGLE, size: 12, color: "999999", space: 8 } } }, { italics: true, color: "555555" })); break
        case "codeBlock": for (const line of (n.content?.map(c => c.text ?? "").join("") ?? "").split("\n")) out.push(new Paragraph({ children: [new TextRun({ text: line || " ", font: "Courier New", size: 20 })], shading: { type: ShadingType.CLEAR, fill: "F3F4F6", color: "auto" } })); break
        case "horizontalRule": out.push(new Paragraph({ border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: "999999", space: 1 } } })); break
        case "pageBreak": out.push(new Paragraph({ children: [new PageBreak()] })); break
        case "bulletList": case "orderedList": for (const li of n.content ?? []) walk(li.content ?? [], level, { list: n.type === "bulletList" ? "bullet" : "number" }), void 0; break
        case "taskList": for (const li of n.content ?? []) { const first = li.content?.[0]; out.push(new Paragraph({ children: [new TextRun({ text: li.attrs?.checked ? "☑ " : "☐ " }), ...(first ? runs(first) : [])], indent: { left: 360 + level * 360 } })); walk((li.content ?? []).slice(1), level + 1, { list: "task" }) } break
        case "listItem": walk(n.content ?? [], level, ctx); break
        case "table": out.push(new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: (n.content ?? []).map(r => new TableRow({ children: (r.content ?? []).map(c => new TableCell({ columnSpan: c.attrs?.colspan, rowSpan: c.attrs?.rowspan, children: (c.content ?? []).map(p => para(p, {}, c.type === "tableHeader" ? { bold: true } : {})), shading: c.type === "tableHeader" ? { type: ShadingType.CLEAR, fill: "F3F4F6", color: "auto" } : undefined })) })) })); out.push(new Paragraph({})); break
        case "image": out.push(new Paragraph({ children: runs({ content: [n] }) })); break
        default: if (n.content) walk(n.content, level, ctx)
      }
    }
  }
  walk((doc as PM).content ?? [])
  const [w, h] = PAGE_MM[s.size]; const margin = mm2tw(s.marginMm)
  const bullets = Array.from({ length: 6 }, (_, level) => ({ level, format: LevelFormat.BULLET, text: ["•", "◦", "▪", "•", "◦", "▪"][level], alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720 + level * 360, hanging: 360 } } } }))
  const numbers = Array.from({ length: 6 }, (_, level) => ({ level, format: [LevelFormat.DECIMAL, LevelFormat.LOWER_LETTER, LevelFormat.LOWER_ROMAN][level % 3], text: `%${level + 1}.`, alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720 + level * 360, hanging: 360 } } } }))
  const file = new Document({
    title, creator: "Study Workspace",
    styles: { default: { document: { run: { font: fontOf(s.font) ?? "Georgia", size: 24 } } } },
    numbering: { config: [{ reference: "bul", levels: bullets }, { reference: "num", levels: numbers }] },
    sections: [{
      properties: { page: { size: { width: mm2tw(w), height: mm2tw(h), orientation: s.orientation === "landscape" ? D.PageOrientation.LANDSCAPE : D.PageOrientation.PORTRAIT }, margin: { top: margin, bottom: margin, left: margin, right: margin } } },
      headers: s.header ? { default: new Header({ children: [new Paragraph({ children: [new TextRun({ text: s.header, size: 18, color: "666666" })] })] }) } : undefined,
      footers: s.pageNumbers || s.footer ? { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [...(s.footer ? [new TextRun({ text: s.footer + (s.pageNumbers ? "   ·   " : ""), size: 18, color: "666666" })] : []), ...(s.pageNumbers ? [new TextRun({ children: [PageNumber.CURRENT], size: 18, color: "666666" })] : [])] })] }) } : undefined,
      children: out.length ? out : [new Paragraph({})],
    }],
  })
  return Packer.toBlob(file)
}
