import { usePages, type PageMeta } from "./storage/pages-store"
import { useSimpleNotes } from "./storage/simple-notes-store"
import { parseNoteFile } from "./markdown-view"

type Dropped = { path: string; text: string }

function fileOf(entry: FileSystemFileEntry) {
  return new Promise<File>(resolve => entry.file(resolve))
}
function entriesOf(dir: FileSystemDirectoryEntry) {
  return new Promise<FileSystemEntry[]>(resolve => dir.createReader().readEntries(resolve))
}
async function walk(entry: FileSystemEntry, prefix: string, out: Dropped[]) {
  if (entry.isFile) {
    const file = await fileOf(entry as FileSystemFileEntry)
    if (!/\.(md|markdown|txt)$/i.test(file.name)) return
    out.push({ path: prefix + file.name, text: await file.text() })
  } else if (entry.isDirectory) {
    const kids = await entriesOf(entry as FileSystemDirectoryEntry)
    for (const kid of kids) await walk(kid, `${prefix}${entry.name}/`, out)
  }
}

export async function collectDropped(dt: DataTransfer): Promise<Dropped[]> {
  const out: Dropped[] = []
  const items = [...dt.items]
  const entries = items.map(item => (item as DataTransferItem & { webkitGetAsEntry?: () => FileSystemEntry | null }).webkitGetAsEntry?.() ?? null).filter(Boolean) as FileSystemEntry[]
  if (entries.length) {
    for (const entry of entries) await walk(entry, "", out)
    return out
  }
  for (const file of [...dt.files]) {
    if (!/\.(md|markdown|txt)$/i.test(file.name)) continue
    out.push({ path: file.name, text: await file.text() })
  }
  return out
}

/** Drop Markdown files or a folder of them into the note tree. Folders in the path become folders. */
export async function importMarkdownNotes(dt: DataTransfer, parentId: string | null) {
  const files = await collectDropped(dt)
  if (!files.length) return 0
  const { create } = usePages.getState()
  const folders = new Map<string, string>()
  const ensure = (path: string, under: string | null) => {
    if (folders.has(path)) return folders.get(path)!
    const id = create(under, { kind: "folder", title: path.split("/").pop() || "Folder", icon: "📁" })
    folders.set(path, id)
    return id
  }
  let n = 0
  for (const file of files) {
    const parts = file.path.split("/").filter(Boolean)
    const name = parts.pop() || "Untitled.md"
    let parent = parentId
    let acc = ""
    for (const folder of parts) {
      acc = acc ? `${acc}/${folder}` : folder
      parent = ensure(acc, parent)
    }
    const parsed = parseNoteFile(file.text)
    const title = parsed.title || name.replace(/\.(md|markdown|txt)$/i, "") || "Untitled"
    create(parent, { kind: "note", title, icon: "📝", tags: parsed.tags, props: parsed.props, text: parsed.body.slice(0, 4000), markdown: file.text, diagram: parsed.diagram } satisfies Partial<PageMeta>)
    n++
  }
  return n
}

export async function importMarkdownComments(dt: DataTransfer, folder?: string) {
  const files = await collectDropped(dt)
  if (!files.length) return 0
  const { create, addFolder } = useSimpleNotes.getState()
  if (folder) addFolder(folder)
  let n = 0
  for (const file of files) {
    const parsed = parseNoteFile(file.text)
    const name = file.path.split("/").pop()?.replace(/\.(md|markdown|txt)$/i, "") || "Untitled"
    create({ title: parsed.title || name, tags: parsed.tags, props: parsed.props, folder, markdown: file.text, diagram: parsed.diagram, text: parsed.body, html: "<p></p>", where: "anywhere" })
    n++
  }
  return n
}
