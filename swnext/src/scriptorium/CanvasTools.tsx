"use client"
import type { ReactNode } from "react"
import { DrawnixDesk } from "@/scriptorium/charts/drawnix-desk"
import { ExcalidrawDesk } from "@/scriptorium/charts/excalidraw-desk"
import { TldrawDesk } from "@/scriptorium/charts/tldraw-desk"
import "@/study/study.css"
import "./studio.css"

function Frame({ title, children }: { title: string; children: ReactNode }) {
  return <div className="sw-study scr-tool">
    <div className="flex items-center gap-2 border-b border-line bg-paper px-3 py-2 text-sm"><b>{title}</b><span className="text-muted">Drawing stays in this tab.</span></div>
    <div className="bench-stage">{children}</div>
  </div>
}

export function ExcalidrawTool() { return <Frame title="Excalidraw"><ExcalidrawDesk /></Frame> }
export function TldrawTool() { return <Frame title="tldraw"><TldrawDesk /></Frame> }
export function DrawnixTool() { return <Frame title="Drawnix"><DrawnixDesk /></Frame> }
