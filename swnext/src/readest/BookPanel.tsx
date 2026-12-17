"use client"
import { useEffect, useRef, useState } from "react"
import type { Tab } from "@/store"
import { useStore } from "@/store"
import { MarkdownView } from "@/editors/markdown-view"
import { addFiles, formatOf, getFile, listBooks, onShelf, READABLE, removeBook, saveProgress, type ShelfBook } from "./shelf"
import { openBook } from "@/lib/open"

export default function BookPanel({ tab }: { tab: Tab }) {
  const id = tab.props.bookId as string | undefined
  if (!id) return <Shelf onOpen={openBook} />
  return <Reader id={id} />
}

export function Shelf({ onOpen }: { onOpen: (id: string) => void }) {
  const [books, setBooks] = useState<ShelfBook[]>([])
  const [hint, setHint] = useState("")
  const reload = () => { void listBooks().then(setBooks) }
  useEffect(() => { reload(); return onShelf(reload) }, [])
  const take = async (files: File[]) => {
    const skipped = files.filter(f => !formatOf(f.name)).map(f => f.name)
    const added = await addFiles(files)
    setHint(skipped.length ? `Skipped ${skipped.join(", ")}. Readest formats: EPUB, PDF, TXT, MD, HTML, FB2, MOBI, CBZ.` : added.length ? `Added ${added.length}.` : "")
    if (added[0]) onOpen(added[0].id)
  }
  return <div className="ebook" onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); void take([...e.dataTransfer.files]) }}>
    <div className="ptool">
      <b>Shelf</b>
      <span style={{ color: "var(--muted)", fontSize: 12 }}>Local, same book formats as Readest. Files stay in this browser.</span>
      <span style={{ flex: 1 }} />
      <label className="btn sm">Add books<input type="file" multiple hidden accept=".epub,.pdf,.txt,.md,.markdown,.html,.htm,.fb2,.mobi,.azw3,.cbz" onChange={e => { void take([...(e.target.files ?? [])]); e.target.value = "" }} /></label>
    </div>
    {hint && <p className="md-err" style={{ padding: "0 12px" }}>{hint}</p>}
    <ul className="lib-list">
      {books.map(b => <li key={b.id}><button className="lib-item" onClick={() => onOpen(b.id)}>
        <span className="ebook-mark">{b.format}</span>
        <div><div className="t">{b.title}</div><div className="m">{READABLE.has(b.format) ? `${Math.round(b.progress * 100)}%` : "Kept on the shelf"}</div></div>
      </button></li>)}
      {!books.length && <li className="empty">Drop an EPUB, PDF, or Markdown file here.</li>}
    </ul>
  </div>
}

function Reader({ id }: { id: string }) {
  const updateTab = useStore(s => s.updateTab)
  const tabId = useStore(s => s.tiles.flatMap(t => t.tabs).find(t => t.kind === "ebook" && t.props.bookId === id)?.id)
  const [book, setBook] = useState<ShelfBook | null>(null)
  const [text, setText] = useState("")
  const [pdf, setPdf] = useState("")
  const [error, setError] = useState("")
  const host = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let dead = false
    let url = ""
    const run = async () => {
      const rows = await listBooks()
      const meta = rows.find(b => b.id === id) ?? null
      const file = await getFile(id)
      if (dead) return
      if (!meta || !file) { setError("That book is no longer on the shelf."); return }
      setBook(meta)
      if (tabId) updateTab(tabId, { title: meta.title })
      if (meta.format === "pdf") { url = URL.createObjectURL(file); setPdf(url); return }
      if (meta.format === "md" || meta.format === "txt" || meta.format === "html") { setText(await file.text()); return }
      if (meta.format !== "epub") { setError(`${meta.format.toUpperCase()} is kept on the shelf. This reader opens EPUB, PDF, HTML, Markdown, and plain text.`); return }
      try {
        await import("foliate-js/view.js")
        if (dead || !host.current) return
        host.current.replaceChildren()
        const view = document.createElement("foliate-view") as HTMLElement & { open: (f: Blob) => Promise<void>; book?: { metadata?: { title?: string; author?: string } } }
        view.style.height = "100%"
        view.style.width = "100%"
        host.current.appendChild(view)
        view.addEventListener("relocate", (event) => {
          const fraction = (event as CustomEvent<{ fraction?: number }>).detail?.fraction
          if (typeof fraction === "number") void saveProgress(id, fraction)
        })
        await view.open(file)
        const title = view.book?.metadata?.title
        if (title && tabId) updateTab(tabId, { title })
      } catch (err) {
        if (!dead) setError(err instanceof Error ? err.message : "The EPUB reader did not open.")
      }
    }
    void run()
    return () => { dead = true; if (url) URL.revokeObjectURL(url) }
  }, [id, tabId, updateTab])

  return <div className="ebook">
    <div className="ptool">
      <b style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{book?.title || "Book"}</b>
      <span className="pill">{book?.format}</span>
      <span style={{ flex: 1 }} />
      <button className="btn ghost sm" onClick={() => { if (confirm("Remove this book from the shelf?")) { void removeBook(id); if (tabId) useStore.getState().closeTab(tabId) } }}>Remove</button>
    </div>
    {error && <p className="md-err" style={{ padding: 12 }}>{error}</p>}
    {pdf && <iframe title={book?.title || "PDF"} src={pdf} style={{ flex: 1, border: 0, width: "100%", background: "#fff" }} />}
    {text && book?.format === "md" && <div style={{ flex: 1, overflow: "auto" }}><MarkdownView source={text} /></div>}
    {text && book?.format === "html" && <iframe title={book.title} sandbox="" srcDoc={text} style={{ flex: 1, border: 0, width: "100%", background: "#fff" }} />}
    {text && book?.format === "txt" && <pre className="ebook-text">{text}</pre>}
    {book?.format === "epub" && !error && <div ref={host} className="ebook-host" />}
  </div>
}
