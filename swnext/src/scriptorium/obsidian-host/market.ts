export type MarketPlugin = {
  id: string
  name: string
  author: string
  description: string
  repo: string
}

export type PluginBundle = {
  manifest: {
    id: string
    name: string
    version: string
    description: string
    author: string
    minAppVersion?: string
    isDesktopOnly?: boolean
  }
  code: string
  css: string
}

async function call<T>(body: Record<string, unknown>): Promise<T> {
  const response = await fetch("/api/scriptorium/market", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })
  const data = await response.json()
  if (!response.ok) throw new Error(typeof data?.error === "string" ? data.error : "The marketplace did not answer.")
  return data as T
}

export function listMarketplace() {
  return call<MarketPlugin[]>({ op: "list" })
}

export function fetchPluginRelease(input: { data: { repo: string } }) {
  return call<PluginBundle>({ op: "release", repo: input.data.repo })
}

export function proxyPluginRequest(input: { data: { url: string; method: string } }) {
  return call<{ status: number; text: string }>({ op: "proxy", url: input.data.url, method: input.data.method })
}
