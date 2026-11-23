"use client";

import { MotionConfig } from "motion/react";
import { useEffect, useState } from "react";
import { Button } from "./upstream/shadcn-button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "./upstream/shadcn-card";
import { MagicCard } from "./upstream/magic-card";
import { RecreatedDialog } from "./implementations/dialog";
import styles from "./frame.module.css";

export function PreviewFrameContent({ componentId, theme }: { componentId: string; theme: "light" | "dark" }) {
  const [buttonState, setButtonState] = useState("Default");
  const [pointerMotion, setPointerMotion] = useState(false);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    const input = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    const sync = () => setPointerMotion(input.matches);
    sync();
    input.addEventListener("change", sync);
    window.parent.postMessage({ type: "ui-lab-preview-ready", componentId }, "*");
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape" && !document.querySelector("dialog[open]")) {
        window.parent.postMessage({ type: "ui-lab-preview-close", componentId }, "*");
      }
    }
    window.addEventListener("keydown", escape, true);
    return () => {
      input.removeEventListener("change", sync);
      window.removeEventListener("keydown", escape, true);
    };
  }, [componentId, theme]);

  return <main className={styles.stage}>
    {componentId === "shadcn-ui/button" && <div className={styles.controls}>
      <label>预览状态 <select className={styles.select} value={buttonState} onChange={(event) => setButtonState(event.target.value)}>
        {["Default", "Hover", "Focus", "Active", "Disabled"].map((state) => <option key={state}>{state}</option>)}
      </select></label>
      <Button data-preview-state={buttonState} disabled={buttonState === "Disabled"}>确认</Button>
    </div>}
    {componentId === "shadcn-ui/card" && <Card className={styles.card}>
      <CardHeader><CardTitle role="heading" aria-level={2}>项目概览</CardTitle><CardDescription>查看项目的最新状态。</CardDescription></CardHeader>
      <CardContent>当前版本 <strong>1.0</strong></CardContent>
      <CardFooter>项目设置</CardFooter>
    </Card>}
    {componentId === "shadcn-ui/dialog" && <RecreatedDialog />}
    {componentId === "magic-ui/magic-card" && <MotionConfig reducedMotion="user">
      {!pointerMotion ? <div className={styles.magicFallback}><MagicContent tracking={false} /></div>
        : <MagicCard className={styles.magic}><MagicContent /></MagicCard>}
    </MotionConfig>}
  </main>;
}

function MagicContent({ tracking = true }: { tracking?: boolean }) {
  return <div className={styles.magicBody}><h2>指针聚光预览</h2><p>{tracking ? "移过卡面，观察聚光的位置变化。" : "触控或减少动态效果环境使用静态样式。"}</p></div>;
}
