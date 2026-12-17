"use client"
import { useState } from "react"
import { Atlas } from "@/scriptorium/studio/atlas"
import { Bench } from "@/scriptorium/studio/bench"
import { Factbook } from "@/scriptorium/studio/factbook"
import { Wordmark } from "@/scriptorium/studio/marks"
import "@/study/study.css"
import "./studio.css"

/** The Scriptorium studio, hosted inside a study-workspace panel. */
export default function StudioPanel() {
  const [bench, setBench] = useState("atlas")
  const [tool, setTool] = useState<string | undefined>()
  const [sel, setSel] = useState<string | undefined>()
  return <div className="sw-study scr-root flex min-h-0 flex-1 flex-col">
    <header className="masthead">
      <div className="flex min-w-0 items-center justify-between gap-4 px-4 py-3">
        <button type="button" onClick={() => setBench("atlas")} className="flex min-h-11 items-center gap-3 text-left">
          <Wordmark />
          <span>
            <span className="block text-xs tracking-widest text-brass">Biblical studies</span>
            <span className="block font-display text-3xl leading-none text-ink">Scriptorium</span>
          </span>
        </button>
        {bench !== "atlas" ? <button type="button" onClick={() => setBench("atlas")} className="min-h-11 shrink-0 rounded-full border border-line bg-paper px-4 text-sm text-ink">Library</button> : null}
      </div>
    </header>
    <div className="min-h-0 flex-1 overflow-auto px-4 py-4">
      <div className={sel ? "grid items-start gap-6 lg:grid-cols-3" : undefined}>
        <div className={sel ? "min-w-0 lg:col-span-2" : undefined}>
          {bench === "atlas" ? <Atlas onOpen={(next, nextTool) => { setBench(next); setTool(nextTool) }} /> : <Bench id={bench} toolId={tool} sel={sel} onPick={setSel} onTool={setTool} />}
        </div>
        {sel ? <Factbook sel={sel} onPick={setSel} onOpen={(next, nextSel) => { setBench(next); if (nextSel) setSel(nextSel) }} onClose={() => setSel(undefined)} /> : null}
      </div>
    </div>
  </div>
}
