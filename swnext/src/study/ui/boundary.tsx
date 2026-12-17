"use client"
import { Component, type ReactNode } from "react"

export class DeskBoundary extends Component<{ name: string; children: ReactNode }, { error: string | null }> {
  state = { error: null as string | null }
  static getDerivedStateFromError(error: Error) { return { error: error.message || "This part failed." } }
  render() {
    if (this.state.error) return <p className="rounded-md border border-destructive/40 bg-card p-4 text-sm text-destructive">{this.props.name} could not open. The rest of the study is still here. {this.state.error}</p>
    return this.props.children
  }
}
