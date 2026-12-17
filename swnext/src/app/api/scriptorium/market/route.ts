import { NextResponse } from "next/server"

export const runtime = "nodejs"

const LIST_URL = "https://raw.githubusercontent.com/obsidianmd/obsidian-releases/master/community-plugins.json"
const REPO = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/

function asText(value: unknown, max = 240) {
  return typeof value === "string" ? value.slice(0, max) : ""
}

function isPublicHttps(url: URL) {
  if (url.protocol !== "https:") return false
  const host = url.hostname.toLowerCase()
  if (host === "localhost" || host.endsWith(".local") || host.endsWith(".internal") || host === "0.0.0.0") return false
  const match = /^(\d+)\.(\d+)\.(\d+)\.(\d+)$/.exec(host)
  if (!match) return true
  const a = Number(match[1])
  const b = Number(match[2])
  if (a === 10 || a === 127 || a === 0) return false
  if (a === 169 && b === 254) return false
  if (a === 172 && b >= 16 && b <= 31) return false
  if (a === 192 && b === 168) return false
  return true
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  const op = body && typeof body === "object" && "op" in body ? String(body.op) : ""
  try {
    if (op === "list") {
      const response = await fetch(LIST_URL)
      if (!response.ok) throw new Error("The Obsidian community list did not load.")
      const rows = (await response.json()) as Record<string, unknown>[]
      const catalog = rows
        .map((row) => ({
          id: asText(row.id, 80),
          name: asText(row.name, 120),
          author: asText(row.author, 80),
          description: asText(row.description, 220),
          repo: asText(row.repo, 160),
        }))
        .filter((row) => row.id && row.repo.includes("/"))
      return NextResponse.json(catalog)
    }
    if (op === "release") {
      const repo = asText(body.repo, 160)
      if (!REPO.test(repo)) throw new Error("That plugin repository is not a public GitHub path.")
      const base = `https://github.com/${repo}/releases/latest/download`
      const manifestResponse = await fetch(`${base}/manifest.json`, { redirect: "follow" })
      if (!manifestResponse.ok) throw new Error("That plugin has no published release.")
      const manifest = (await manifestResponse.json()) as Record<string, unknown>
      const codeResponse = await fetch(`${base}/main.js`, { redirect: "follow" })
      if (!codeResponse.ok) throw new Error("The release did not include main.js.")
      const code = await codeResponse.text()
      if (code.length > 5_000_000) throw new Error("That plugin is too large for this host.")
      const cssResponse = await fetch(`${base}/styles.css`, { redirect: "follow" })
      const css = cssResponse.ok ? (await cssResponse.text()).slice(0, 400_000) : ""
      return NextResponse.json({
        manifest: {
          id: asText(manifest.id, 80),
          name: asText(manifest.name, 120) || repo,
          version: asText(manifest.version, 40),
          description: asText(manifest.description, 240),
          author: asText(manifest.author, 80),
          isDesktopOnly: Boolean(manifest.isDesktopOnly),
        },
        code,
        css,
      })
    }
    if (op === "proxy") {
      const method = asText(body.method, 8).toUpperCase() || "GET"
      let parsed: URL
      try { parsed = new URL(String(body.url ?? "")) } catch { throw new Error("The plugin asked for a URL this host will not fetch.") }
      if (!isPublicHttps(parsed) || !["GET", "POST"].includes(method)) throw new Error("The plugin asked for a URL this host will not fetch.")
      const response = await fetch(parsed, {
        method,
        redirect: "follow",
        headers: { Accept: "text/html,application/json;q=0.9,*/*;q=0.8", "User-Agent": "Mozilla/5.0 (compatible; Scriptorium/1.0)" },
      })
      const text = (await response.text()).slice(0, 1_000_000)
      return NextResponse.json({ status: response.status, text })
    }
    return NextResponse.json({ error: "Unknown request." }, { status: 400 })
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "The marketplace failed." }, { status: 400 })
  }
}
