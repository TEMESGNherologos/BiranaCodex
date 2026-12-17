import type { ComponentType } from "react"
import dynamic from "next/dynamic"
import type { Tab } from "@/store"

const load = (importer: () => Promise<{ default: ComponentType<{ tab: Tab }> }>) => dynamic(importer, { ssr: false })

/**
 * Tools added beside the Bible workspace. Scriptorium is the original studio.
 * The three canvases are also opened on their own, because drawing is a tool, not a chart.
 */
export interface ExtensionPanel { title: string; icon?: string; component: ComponentType<{ tab: Tab }>; menu?: "tools" | "guided" }
export const EXTENSION_PANELS: Record<string, ExtensionPanel> = {
  scriptorium: { title: "Scriptorium", menu: "tools", component: load(() => import("@/scriptorium/StudioPanel")) },
  excalidraw: { title: "Excalidraw", menu: "tools", component: load(() => import("@/scriptorium/CanvasTools").then(m => ({ default: m.ExcalidrawTool }))) },
  tldraw: { title: "tldraw", menu: "tools", component: load(() => import("@/scriptorium/CanvasTools").then(m => ({ default: m.TldrawTool }))) },
  drawnix: { title: "Drawnix", menu: "tools", component: load(() => import("@/scriptorium/CanvasTools").then(m => ({ default: m.DrawnixTool }))) },
}