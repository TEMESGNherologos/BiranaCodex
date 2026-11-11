"use client"

import dynamic from "next/dynamic"
import type { JSONContent } from "@tiptap/core"

import initialContent from "@/components/tiptap-templates/page-docx/data/content.json"

const PageDocxEditor = dynamic(
  () => import("./page-docx-editor").then((mod) => mod.PageDocxEditor),
  {
    ssr: false,
  }
)

export function PageDocxClientPage({ room }: { room: string }) {
  return (
    <PageDocxEditor
      initialContent={initialContent as JSONContent}
      room={room}
    />
  )
}
