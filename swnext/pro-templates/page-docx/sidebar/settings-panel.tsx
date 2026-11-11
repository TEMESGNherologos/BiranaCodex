import React from "react"

import { Separator } from "@/components/tiptap-ui-primitive/separator"

/**
 * Sidebar panel wrapper. Iterates its child `SettingsGroup` elements and
 * auto-inserts a horizontal `Separator` between each so callers don't have
 * to repeat the separator boilerplate at every group boundary.
 */
export function SettingsPanel({ children }: { children: React.ReactNode }) {
  const groups = React.Children.toArray(children).filter(Boolean)
  return (
    <div className="tiptap-panel">
      {groups.map((child, idx) => (
        <React.Fragment key={idx}>
          {idx > 0 && (
            <Separator
              orientation="horizontal"
              className="tiptap-panel-separator"
            />
          )}
          {child}
        </React.Fragment>
      ))}
    </div>
  )
}

/**
 * Labeled section inside a `SettingsPanel`. Renders the standard
 * `.tiptap-panel-group-label` + `.tiptap-panel-group-content` nesting.
 */
export function SettingsGroup({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="tiptap-panel-group">
      <div className="tiptap-panel-group-label">{label}</div>
      <div className="tiptap-panel-group-content">{children}</div>
    </div>
  )
}
