import { redirect } from "next/navigation"

function createRoomId() {
  return globalThis.crypto?.randomUUID?.() ?? String(Date.now())
}

function serializeSearchParams(
  searchParams: Record<string, string | string[] | undefined>
) {
  const params = new URLSearchParams()

  for (const [key, value] of Object.entries(searchParams)) {
    if (Array.isArray(value)) {
      for (const item of value) params.append(key, item)
      continue
    }

    if (value != null) params.set(key, value)
  }

  const query = params.toString()

  return query ? `?${query}` : ""
}

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const query = serializeSearchParams(await searchParams)

  redirect(`/docx/${createRoomId()}${query}`)
}
