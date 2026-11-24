"use client";

import { Component, useEffect, useState, type ReactNode } from "react";
import { showcases } from "./implementations/showcase";
import { motionPolicy, onceIntervals } from "./motion-policy";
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
  const policy = motionPolicy(componentId);
  const Showcase = showcases[componentId];
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(!inline);
  const [hidden, setHidden] = useState(false);
  const [paused, setPaused] = useState(false);
  const [replay, setReplay] = useState(0);
  const [onceDone, setOnceDone] = useState(false);
  const [pointerMotion, setPointerMotion] = useState(false);
  const [motionEnabled, setMotionEnabled] = useState(false);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    if (!Showcase) {
      window.parent.postMessage({ type: "ui-lab-preview-error", componentId }, "*");
      return;
    }
    const input = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    const sync = () => { setPointerMotion(input.matches); setMotionEnabled(motion.matches); };
    sync();
    setReady(true);
    input.addEventListener("change", sync);
    motion.addEventListener("change", sync);
    function visibility(event: MessageEvent) {
      if (!inline || event.source !== window.parent || event.data?.type !== "ui-lab-preview-visibility"
        || event.data.componentId !== componentId || typeof event.data.visible !== "boolean") return;
      setVisible(event.data.visible);
      if (event.data.onceDone === true) setOnceDone(true);
    }
    const documentVisibility = () => setHidden(document.hidden);
    documentVisibility();
    document.addEventListener("visibilitychange", documentVisibility);
    window.addEventListener("message", visibility);
    window.parent.postMessage({ type: "ui-lab-preview-ready", componentId }, "*");
    function escape(event: KeyboardEvent) {
      if (!inline && event.key === "Escape" && !event.defaultPrevented && !document.querySelector("dialog[open]")) {
        window.parent.postMessage({ type: "ui-lab-preview-close", componentId }, "*");
      }
    }
    window.addEventListener("keydown", escape);
    return () => {
      input.removeEventListener("change", sync);
      motion.removeEventListener("change", sync);
      window.removeEventListener("keydown", escape);
      window.removeEventListener("message", visibility);
      document.removeEventListener("visibilitychange", documentVisibility);
    };
  }, [componentId, theme, inline, Showcase]);

  const running = motionEnabled && visible && !hidden && !paused && (policy === "AUTO" || (policy === "ONCE" && !onceDone));
  useEffect(() => {
    if (policy !== "ONCE" || !running) return;
    const timer = window.setTimeout(() => {
      setOnceDone(true);
      window.parent.postMessage({ type: "ui-lab-preview-once-complete", componentId }, "*");
    }, onceIntervals[componentId]);
    return () => window.clearTimeout(timer);
  }, [componentId, policy, running, replay]);

  return <main className={styles.stage} data-preview-ready={ready} data-motion-policy={policy} data-motion-running={running}>
    {!Showcase && <p role="alert">此组件的预览实现未注册。</p>}
    {Showcase && <PreviewBoundary componentId={componentId}>
      <Showcase key={replay} pointerMotion={pointerMotion} motionEnabled={motionEnabled}
        animationActive={running} inline={inline} />
      {(policy === "AUTO" || policy === "ONCE") && <div className={styles.motionControls}>
        {policy === "AUTO" && <button disabled={!motionEnabled} onClick={() => setPaused((value) => !value)}>{paused ? "播放" : "暂停"}</button>}
        <button disabled={!motionEnabled} onClick={() => {
          window.parent.postMessage({ type: "ui-lab-preview-once-reset", componentId }, "*");
          setPaused(false);
          setOnceDone(false);
          setReplay((value) => value + 1);
        }}>重播</button>
      </div>}
    </PreviewBoundary>}
  </main>;
}
