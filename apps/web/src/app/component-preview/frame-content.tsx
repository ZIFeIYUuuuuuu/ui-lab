"use client";

import { Component, useEffect, useState, type ReactNode } from "react";
import { showcases } from "./implementations/showcase";
import styles from "./frame.module.css";

class PreviewBoundary extends Component<{ componentId: string; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    window.parent.postMessage({ type: "ui-lab-preview-error", componentId: this.props.componentId }, "*");
  }

  render() {
    return this.state.failed ? <p role="alert">此组件在预览运行时出错。</p> : this.props.children;
  }
}

export function PreviewFrameContent({ componentId, theme, inline }: { componentId: string; theme: "light" | "dark"; inline: boolean }) {
  const [pointerMotion, setPointerMotion] = useState(false);
  const [motionEnabled, setMotionEnabled] = useState(false);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    const input = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    const sync = () => { setPointerMotion(input.matches); setMotionEnabled(motion.matches); };
    sync();
    input.addEventListener("change", sync);
    motion.addEventListener("change", sync);
    window.parent.postMessage({ type: "ui-lab-preview-ready", componentId }, "*");
    function escape(event: KeyboardEvent) {
      if (!inline && event.key === "Escape" && !document.querySelector("dialog[open]")) {
        window.parent.postMessage({ type: "ui-lab-preview-close", componentId }, "*");
      }
    }
    window.addEventListener("keydown", escape, true);
    return () => {
      input.removeEventListener("change", sync);
      motion.removeEventListener("change", sync);
      window.removeEventListener("keydown", escape, true);
    };
  }, [componentId, theme, inline]);

  const Showcase = showcases[componentId];
  return <main className={styles.stage}>
    {Showcase && <PreviewBoundary componentId={componentId}><Showcase pointerMotion={pointerMotion} motionEnabled={motionEnabled} inline={inline} /></PreviewBoundary>}
  </main>;
}
