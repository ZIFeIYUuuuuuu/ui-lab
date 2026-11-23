"use client";

import { useTheme } from "next-themes";
import { useEffect, useRef, useState } from "react";
import { Button } from "@ui-lab/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@ui-lab/ui/dialog";
import { sourceLabels } from "../component-preview/definitions";
import type { Entry } from "./model";

const sizes = { Desktop: 850, Tablet: 680, Mobile: 340 };

export function Preview({ entry }: { entry: Entry }) {
  const { resolvedTheme } = useTheme();
  const theme = resolvedTheme === "light" ? "light" : "dark";
  const [open, setOpen] = useState(false);
  const [size, setSize] = useState<keyof typeof sizes>("Desktop");
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  const [attempt, retry] = useState(0);
  const frame = useRef<HTMLIFrameElement>(null);
  const preview = entry.preview;
  const available = preview.sourceKind !== "UNAVAILABLE";

  useEffect(() => {
    if (!open || !available) return;
    const timer = window.setTimeout(() => setStatus("failed"), 10_000);
    function receive(event: MessageEvent) {
      if (event.source !== frame.current?.contentWindow || event.origin !== "null"
        || event.data?.componentId !== entry.id) return;
      if (event.data.type === "ui-lab-preview-close") { setOpen(false); return; }
      if (event.data.type === "ui-lab-preview-error") {
        window.clearTimeout(timer);
        setStatus("failed");
        return;
      }
      if (event.data.type !== "ui-lab-preview-ready") return;
      window.clearTimeout(timer);
      setStatus("ready");
    }
    window.addEventListener("message", receive);
    return () => { window.clearTimeout(timer); window.removeEventListener("message", receive); };
  }, [open, available, attempt, entry.id, theme]);

  return (
    <Dialog open={open} onOpenChange={(next) => { setStatus("loading"); setOpen(next); }}>
      <DialogTrigger asChild><Button variant="outline" size="sm">{available ? "预览" : "预览状态"} <span className="sr-only">{entry.name}</span></Button></DialogTrigger>
      <DialogContent className="max-h-[90dvh] sm:max-w-[min(96vw,62rem)]">
        <DialogTitle>{entry.name} 预览</DialogTitle>
        <DialogDescription>{entry.library} · {sourceLabels[preview.sourceKind]}</DialogDescription>
        {available && <>
          <label className="text-sm">预览尺寸 <select className="ml-2 rounded-md border border-border bg-background p-1" value={size}
            onChange={(event) => setSize(event.target.value as keyof typeof sizes)}>
            {Object.keys(sizes).map((value) => <option key={value}>{value}</option>)}
          </select></label>
          {status === "loading" && <p role="status" className="text-sm">正在加载站内预览…</p>}
          {status === "failed" ? <div role="alert"><p>站内预览加载失败。</p>
            <Button onClick={() => { setStatus("loading"); retry((value) => value + 1); }}>重试预览</Button>
          </div> : <div inert={status !== "ready"} className="min-w-0 max-w-full overflow-x-auto rounded-lg border border-border">
            <iframe ref={frame} key={attempt} title={`${entry.name} 站内预览`} sandbox="allow-scripts allow-forms"
              src={`/component-preview/frame/${entry.id}?theme=${theme}`} className="block h-[25rem] border-0"
              style={{ visibility: status === "ready" ? "visible" : "hidden", width: sizes[size], maxWidth: size === "Mobile" ? "100%" : undefined }} />
          </div>}
        </>}
        <details open={!available} className="text-sm text-muted-foreground">
          <summary className="cursor-pointer">来源、观察和验证</summary>
          <div className="mt-2 space-y-2">
            {preview.upstream && <>
              <p className="break-all">上游提交 <code>{preview.upstream.commit}</code> · {preview.upstream.license}</p>
              <ul>{preview.upstream.notices.map((url) => <li key={url}><a href={url} target="_blank" rel="noreferrer" className="underline">上游版权与许可证</a></li>)}</ul>
            </>}
            {preview.implementationSkillName && <p>Skill <code>{preview.implementationSkillName}</code> · <code className="break-all">{preview.implementationSkillPath}</code></p>}
            {preview.observedStates.length > 0 && <p>已记录状态 · {preview.observedStates.join(" · ")}</p>}
            {preview.reproducedBehaviors.length > 0 && <ul className="list-disc pl-5">{preview.reproducedBehaviors.map((behavior) => <li key={behavior}>{behavior}</li>)}</ul>}
            <ul className="list-disc pl-5">{preview.knownDifferences.map((note) => <li key={note}>{note}</li>)}</ul>
            <p>预览质量 · Level {preview.qualityLevel} · {preview.visualQuality}</p>
            {preview.verifiedBehaviors.length > 0 && <p>已验证 · {preview.verifiedBehaviors.join(" · ")}</p>}
            {preview.missingBehaviors.length > 0 && <p>待验证 · {preview.missingBehaviors.join(" · ")}</p>}
            <p>{preview.validationStatus === "VERIFIED" ? "已通过站内浏览器验收" : "待完成站内浏览器验收"}</p>
            {preview.lastVerifiedAt && <p>验证日期 · {preview.lastVerifiedAt}</p>}
            <p className="flex flex-wrap gap-3">
              {preview.referenceDemoUrl && <a className="underline" href={preview.referenceDemoUrl} target="_blank" rel="noreferrer">参考演示</a>}
              <a className="underline" href={preview.referenceDocumentationUrl} target="_blank" rel="noreferrer">参考文档</a>
            </p>
          </div>
        </details>
      </DialogContent>
    </Dialog>
  );
}
