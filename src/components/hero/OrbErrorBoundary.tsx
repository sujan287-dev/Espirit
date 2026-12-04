"use client";

import { Component, type ReactNode } from "react";

type Props = { onError: () => void; children: ReactNode };

/**
 * Catches anything the live orb throws (the 3D chunk failing to download, WebGL context creation, a shader that
 * will not compile) and renders nothing in its place. HeroScene then keeps the CSS still, which sits underneath
 * the canvas the whole time, so the hero never breaks and the rest of the page is unaffected.
 */
export class OrbErrorBoundary extends Component<Props, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
