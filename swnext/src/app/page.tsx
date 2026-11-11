"use client"
import dynamic from "next/dynamic"

// The workspace is entirely client-side (persisted state, IndexedDB, d3, Tiptap), so it is not server-rendered.
const App = dynamic(() => import("@/App"), { ssr: false, loading: () => <div className="empty" style={{ paddingTop: 80 }}>Loading…</div> })

export default function Page() {
  return <App />
}
