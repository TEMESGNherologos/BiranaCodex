import type { ComponentType } from "react"
import type { Tab } from "@/store"

/**
 * Extension point for additional panels (diagramming, charting and whiteboard libraries, etc.).
 * Add an entry here and the panel opens as a normal tab (tiling, layouts and persistence included).
 * Browser-only libraries must be loaded with next/dynamic({ ssr: false }) — see docs/ADDING_LIBRARIES.md.
 */
export interface ExtensionPanel { title: string; icon?: string; component: ComponentType<{ tab: Tab }>; menu?: "tools" | "guided" }
export const EXTENSION_PANELS: Record<string, ExtensionPanel> = {
  // Example (disabled):
  // whiteboard: { title: "Whiteboard", component: dynamic(() => import("@/extensions/whiteboard"), { ssr: false }), menu: "tools" },
}
