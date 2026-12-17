// Local book shelf. Same formats Readest opens, stored in this browser (IndexedDB),
// not a second app and not a remote account.
export type ShelfBook = { id: string; title: string; author: string; format: string; added: number; progress: number }

const FORMATS: Record<string, string> = {
  epub: "epub", pdf: "pdf", txt: "txt", text: "txt", md: "md", markdown: "md",
  html: "html", htm: "html", fb2: "fb2", mobi: "mobi", azw3: "azw3", cbz: "cbz",
}
export const READABLE = new Set(["epub", "pdf", "txt", "md", "html"])
export function formatOf(name: string) { return FORMATS[name.split(".").pop()?.toLowerCase() ?? ""] ?? "" }

const listeners = new Set<() => void>()
export function onShelf(fn: () => void) { listeners.add(fn); return () => listeners.delete(fn) }
const ping = () => listeners.forEach(fn => fn())

function db() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const req = indexedDB.open("readest-shelf", 1)
    req.onupgradeneeded = () => {
      const base = req.result
      if (!base.objectStoreNames.contains("books")) base.createObjectStore("books", { keyPath: "id" })
      if (!base.objectStoreNames.contains("files")) base.createObjectStore("files")
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}
function tx<T>(store: string, mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest<T>) {
  return db().then(base => new Promise<T>((resolve, reject) => {
    const t = base.transaction(store, mode)
    const req = run(t.objectStore(store))
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  }))
}

export const listBooks = () => tx<ShelfBook[]>("books", "readonly", s => s.getAll()).then(rows => rows.sort((a, b) => b.added - a.added))
export const getFile = (id: string) => tx<Blob | undefined>("files", "readonly", s => s.get(id))
export const saveProgress = (id: string, progress: number) => tx<ShelfBook | undefined>("books", "readwrite", s => s.get(id)).then(book => {
  if (!book) return
  book.progress = progress
  return tx("books", "readwrite", s => s.put(book)).then(ping)
})

export async function addFiles(files: File[]) {
  const added: ShelfBook[] = []
  for (const file of files) {
    const format = formatOf(file.name)
    if (!format) continue
    const book: ShelfBook = { id: crypto.randomUUID(), title: file.name.replace(/\.[^.]+$/, ""), author: "", format, added: Date.now(), progress: 0 }
    await tx("books", "readwrite", s => s.put(book))
    await tx("files", "readwrite", s => s.put(file, book.id))
    added.push(book)
  }
  if (added.length) ping()
  return added
}
export async function removeBook(id: string) {
  await tx("books", "readwrite", s => s.delete(id))
  await tx("files", "readwrite", s => s.delete(id))
  ping()
}
