"use client";

import { Component, type ReactNode } from "react";

interface ErrorBoundaryProps {
  children: ReactNode;
  /** Rendered when the subtree crashes. Defaults to null (render nothing). */
  fallback?: ReactNode;
  /** Optional label for the console diagnostic. */
  label?: string;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

/**
 * Generic error boundary — wraps fragile subtrees (WebGL / Three.js scenes)
 * so a crash on low-end devices degrades to a graceful fallback instead of
 * taking down the whole page.
 */
export default class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    if (process.env.NODE_ENV !== "production") {
      console.error(`[ErrorBoundary${this.props.label ? `: ${this.props.label}` : ""}]`, error);
    }
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback ?? null;
    }
    return this.props.children;
  }
}
