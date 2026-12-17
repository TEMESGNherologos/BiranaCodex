"use client"
import dynamic from "next/dynamic"
import { LoadingMark } from "@/components/common"

// The workspace is entirely client-side (persisted state, IndexedDB, d3, Tiptap), so it is not server-rendered.
const App = dynamic(() => import("@/App"), { ssr: false, loading: () => <LoadingMark fill /> })

export default function Page() {
  return <App />
}
