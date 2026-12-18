import type { ComponentType } from "react"
import type { Tab } from "../store"

export interface ExtensionPanelDef {
  title: string
  menu?: "tools" | "guides"
  component: ComponentType<{ tab: Tab }>
}

export const EXTENSION_PANELS: Record<string, ExtensionPanelDef> = {}
