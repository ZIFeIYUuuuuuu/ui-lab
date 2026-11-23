"use client";

import { useTheme } from "next-themes";
import { useEffect, useRef, useState } from "react";
import { motionPolicy } from "./motion-policy";
import { requestAutomaticPreview } from "./motion-budget";
import type { PreviewDefinition } from "./definitions";

export function InlinePreview({ name, definition, featured = false }: { name: string; definition: PreviewDefinition; featured?: boolean }) {
  const { resolvedTheme } = useTheme();
  const theme = resolvedTheme === "light" ? "light" : "dark";
  const stage = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const onceDone = useRef(false);
  const [visibleRatio, setVisibleRatio] = useState(0);
  const visible = visibleRatio >= .45;
  const [allowed, setAllowed] = useState(false);
  const [near, setNear] = useState(false);
  const [attempt, retry] = useState(0);
  const [readyKey, setReadyKey] = useState("");
  const [failure, setFailure] = useState<{ key: string; reason: string }>();
  const key = `${theme}:${attempt}`;
  const ready = readyKey === key;
  const failed = failure?.key === key;
  const policy = motionPolicy(definition.componentId);
  const available = definition.sourceKind !== "UNAVAILABLE";

  useEffect(() => {
    if (!stage.current || !available) return;
    const observer = new IntersectionObserver(([entry]) => {
      setNear(entry.isIntersecting);
      if (!entry.isIntersecting) { setReadyKey(""); setFailure(undefined); }
    }, { rootMargin: "160px 0px" });
    observer.observe(stage.current);
    const viewport = new IntersectionObserver(([entry]) => setVisibleRatio(entry.intersectionRatio), { threshold: [.45, .75, .98] });
    viewport.observe(stage.current);
    return () => { observer.disconnect(); viewport.disconnect(); };
  }, [available]);

  useEffect(() => {
    if (!near || !available) return;
    const timer = window.setTimeout(() => setFailure({ key, reason: "运行环境未就绪。" }), 10_000);
    function onMessage(event: MessageEvent) {
      if (event.origin !== "null" || event.source !== frame.current?.contentWindow
        || event.data?.componentId !== definition.componentId) return;
      if (event.data.type === "ui-lab-preview-error") {
        window.clearTimeout(timer);
        setFailure({ key, reason: "组件在预览运行时出错。" });
        return;
      }
      if (["ui-lab-preview-once-complete", "ui-lab-preview-once-reset"].includes(event.data.type)) {
        onceDone.current = event.data.type === "ui-lab-preview-once-complete";
        return;
      }
      if (event.data.type !== "ui-lab-preview-ready") return;
      window.clearTimeout(timer);
      setReadyKey(key);
    }
    window.addEventListener("message", onMessage);
    return () => { window.clearTimeout(timer); window.removeEventListener("message", onMessage); };
  }, [near, available, key, definition.componentId]);

  useEffect(() => {
    if (policy !== "AUTO" || !visible || !ready || !near || failed) return;
    return requestAutomaticPreview((featured ? 2 : 0) + visibleRatio, setAllowed);
  }, [policy, visible, ready, near, failed, featured, visibleRatio]);

  useEffect(() => {
    if (!near || !ready || failed) return;
    function send() {
      frame.current?.contentWindow?.postMessage({
        type: "ui-lab-preview-visibility", componentId: definition.componentId,
        visible: visible && !document.hidden && (policy !== "AUTO" || allowed),
        onceDone: onceDone.current,
      }, "*");
    }
    send();
    document.addEventListener("visibilitychange", send);
    return () => document.removeEventListener("visibilitychange", send);
  }, [near, ready, failed, visible, policy, allowed, definition.componentId]);

  const form = ["accordion", "checkbox", "checkbox-group", "collapsible", "popover", "slider"].includes(definition.componentId.split("/")[1]);
  const tall = policy === "HOVER" || definition.componentId === "magic-ui/border-beam";
  const height = featured ? "h-[15.5rem] md:h-[17rem]" : form ? "h-80" : tall ? "h-64" : "h-56";
  return <div ref={stage} className={`relative isolate min-w-0 overflow-hidden bg-muted/65 ${height}`} aria-label={`${name} 实时预览`}>
    {!available || failed || !near || !ready ? <div className="absolute inset-0 grid content-center justify-items-center gap-2 px-4 text-center text-sm text-muted-foreground">
      {!available ? <p>{definition.knownDifferences[0]}</p>
        : failed ? <><p role="alert">预览加载失败。{failure?.reason}</p>
          <button className="rounded border border-border px-2 py-1" onClick={() => retry((value) => value + 1)}>重试预览</button></>
        : <p role={near ? "status" : undefined}>{near ? `正在加载 ${name}…` : "滚动到此处加载实时预览"}</p>}
    </div> : null}
    {available && near && !failed && <iframe ref={frame} key={key} title={`${name} 内联预览`} sandbox="allow-scripts allow-forms"
      src={`/component-preview/frame/${definition.componentId}?theme=${theme}&inline=1`}
      className="relative block size-full border-0" style={{ visibility: ready ? "visible" : "hidden" }} />}
  </div>;
}
