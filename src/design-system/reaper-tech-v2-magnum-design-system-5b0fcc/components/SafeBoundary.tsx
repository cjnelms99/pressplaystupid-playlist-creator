import { Component, type ReactNode } from "react";

/** Keeps a crashing widget (e.g. the wallet button) from taking down the whole page. */
export default class SafeBoundary extends Component<{ children: ReactNode; fallback?: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.warn("Widget failed to render:", error);
  }
  render() {
    return this.state.failed ? this.props.fallback ?? null : this.props.children;
  }
}
