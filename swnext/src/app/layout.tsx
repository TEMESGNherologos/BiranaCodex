import type { Metadata, Viewport } from "next"
import "../styles.css"
import "../study/study.css"
import "./tiptap-base.scss"

export const metadata: Metadata = {
  title: "Study Workspace",
  description: "A tiled Bible-study workspace: reader, original-language tools, Factbook, studies and three Tiptap editors.",
  icons: { icon: "/icon.svg" },
}
export const viewport: Viewport = { width: "device-width", initialScale: 1 }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <div id="root">{children}</div>
      </body>
    </html>
  )
}
