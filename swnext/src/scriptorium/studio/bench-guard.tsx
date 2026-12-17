import { Component, type ReactNode } from "react";

export class BenchGuard extends Component<{ children: ReactNode }, { message: string | null }> {
  state = { message: null as string | null };

  static getDerivedStateFromError(error: unknown) {
    return { message: error instanceof Error ? error.message : "This bench failed to draw." };
  }

  render() {
    if (this.state.message) {
      return (
        <p className="rounded-card border border-line bg-paper p-4 text-sm text-oxblood">
          This desk could not start. {this.state.message}
        </p>
      );
    }
    return this.props.children;
  }
}
