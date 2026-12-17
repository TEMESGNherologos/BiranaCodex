"use client"
import CodeBlock from "@tiptap/extension-code-block"
import { NodeViewContent, NodeViewWrapper, ReactNodeViewRenderer, type NodeViewProps } from "@tiptap/react"
import { MermaidView } from "./mermaid-view"

const START = /^(?:graph|flowchart|sequenceDiagram|classDiagram|stateDiagram(?:-v2)?|erDiagram|journey|gantt|pie|gitGraph|mindmap|timeline|quadrantChart|sankey-beta|xychart-beta|block-beta|C4Context|requirementDiagram)\b/

export function looksMermaid(language: string, text: string) {
  return language === "mermaid" || START.test(text.trim())
}

function MermaidCodeView({ node, updateAttributes, selected }: NodeViewProps) {
  const language = String(node.attrs.language || "")
  const text = node.textContent
  const diagram = looksMermaid(language, text) && text.trim().length > 0
  return (
    <NodeViewWrapper className={"md-code" + (selected ? " is-selected" : "")}>
      <div className="md-code-lang" contentEditable={false}>
        <select aria-label="Code language" value={language} onChange={e => updateAttributes({ language: e.target.value || null })}>
          <option value="">text</option>
          <option value="mermaid">mermaid</option>
          <option value="js">javascript</option>
          <option value="ts">typescript</option>
          <option value="html">html</option>
          <option value="css">css</option>
        </select>
      </div>
      {diagram && !selected ? <div contentEditable={false}><MermaidView source={text} /></div> : <pre className="md-code-src"><NodeViewContent /></pre>}
    </NodeViewWrapper>
  )
}

/** A normal code block. A `mermaid` block draws in the note instead of sitting in a fixed box. */
export const MermaidCodeBlock = CodeBlock.extend({
  addNodeView() {
    return ReactNodeViewRenderer(MermaidCodeView)
  },
})
