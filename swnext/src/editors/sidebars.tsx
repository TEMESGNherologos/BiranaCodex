"use client"
import { PanelLeftClose, PanelLeftOpen } from "lucide-react"
import { useStore } from "@/store"

export type SidebarKey = "comments" | "notes" | "documents" | "outline"
export const SIDEBAR_DEFAULTS = { comments: true, notes: true, documents: true, outline: false }

/** Whether a note-list or outline is open. The choice is stored with the other settings. */
export function useSidebar(key: SidebarKey) {
  const sidebars = useStore(s => s.settings.sidebars)
  const setSettings = useStore(s => s.setSettings)
  const open = sidebars?.[key] ?? SIDEBAR_DEFAULTS[key]
  const setOpen = (value: boolean) => setSettings({ sidebars: { ...SIDEBAR_DEFAULTS, ...sidebars, [key]: value } })
  return { open, toggle: () => setOpen(!open), setOpen }
}

export function HideList({ onClick, label }: { onClick: () => void; label: string }) {
  return <button type="button" className="icon-btn" aria-label={`Hide ${label}`} title={`Hide ${label}`} onClick={onClick}><PanelLeftClose size={15} /></button>
}

export function ShowList({ onClick, label }: { onClick: () => void; label: string }) {
  return <button type="button" className="side-edge" aria-label={`Show ${label}`} title={`Show ${label}`} onClick={onClick}><PanelLeftOpen size={15} /></button>
}
