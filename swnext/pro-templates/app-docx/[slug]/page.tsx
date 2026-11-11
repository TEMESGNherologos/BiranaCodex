import type { Metadata } from "next"

import { documentGoogleFontsHref } from "@/components/tiptap-templates/page-docx/lib/page-docx-fonts"
import { PageDocxClientPage } from "@/components/tiptap-templates/page-docx/page-docx-client"

export const metadata: Metadata = {
  title: "DOCX Editor | Tiptap Templates",
  description:
    "A paginated DOCX editor with Tiptap Pages, collaboration, configurable page layout, and DOCX/PDF export.",
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params

  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link
        rel="preconnect"
        href="https://fonts.gstatic.com"
        crossOrigin="anonymous"
      />
      <link rel="stylesheet" href={documentGoogleFontsHref} />
      <PageDocxClientPage room={slug} />
    </>
  )
}
