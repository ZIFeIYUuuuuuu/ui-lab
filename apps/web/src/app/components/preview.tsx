"use client";

import { useTheme } from "next-themes";
import { useState } from "react";
import { ExternalLink } from "lucide-react";
import { Button } from "@ui-lab/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@ui-lab/ui/dialog";
import type { Entry } from "./model";

const sizes = { Desktop: 850, Tablet: 680, Mobile: 340 };
const buttonStates = ["Default", "Hover", "Focus", "Active", "Disabled"] as const;

function adaptedDocument(id: string, state: string, theme: string | undefined) {
  if (id !== "shadcn-ui/button" && id !== "shadcn-ui/card") return undefined;
  const content = id.endsWith("/button")
    ? `<button class="${buttonStates.find((value) => value === state) ?? "Default"}" ${state === "Disabled" ? "disabled" : ""}>确认</button>`
    : '<article><header><h1>项目概览</h1><p>查看项目的最新状态。</p></header><section>当前版本 <strong>1.0</strong></section><footer>项目设置</footer></article>';
  return `<!doctype html><html lang="zh-CN"><meta charset="UTF-8"><style>
    :root{color-scheme:${theme === "dark" ? "dark" : "light"};font:15px system-ui,sans-serif}*{box-sizing:border-box}
    body{margin:0;padding:20px;min-height:100vh;display:grid;place-items:center;background:light-dark(#f5f5f5,#141414);color:light-dark(#171717,#fafafa)}
    button{padding:9px 17px;border:0;border-radius:6px;background:light-dark(#171717,#fafafa);color:light-dark(#fafafa,#171717);font:inherit;font-weight:600}
    button:hover,.Hover{opacity:.84}button:active,.Active{background:light-dark(#444,#ccc)}
    button:focus-visible,.Focus{outline:3px solid #7c9683;outline-offset:3px}button:disabled{opacity:.42}
    article{padding:22px 0;border:1px solid light-dark(#dedede,#373737);background:light-dark(white,#202020);width:min(100%,440px);border-radius:14px;display:grid;gap:18px}
    article>*{margin:0;padding:0 22px}h1{font-size:17px;margin:0 0 5px}
    p,footer{font-size:13px;opacity:.75;margin:0}section{display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px}
    </style><body>${content}</body></html>`;
}

export function Preview({ entry }: { entry: Entry }) {
  const { resolvedTheme } = useTheme();
  const [size, setSize] = useState<keyof typeof sizes>("Desktop");
  const [state, setState] = useState<string>("Default");
  const [adapted, setAdapted] = useState(false);
  const [failed, setFailed] = useState(false);
  if (!entry.demo && !entry.adapted) return <span className="text-xs text-muted-foreground">预览不可用</span>;
  const document = adapted && entry.adapted ? adaptedDocument(entry.id, state, resolvedTheme) : undefined;

  return (
    <Dialog onOpenChange={(open) => { if (open) { setFailed(false); setAdapted(!entry.demo); } }}>
      <DialogTrigger asChild><Button variant="outline" size="sm">预览 <span className="sr-only">{entry.name}</span></Button></DialogTrigger>
      <DialogContent className="max-h-[90dvh] sm:max-w-[min(96vw,62rem)]">
        <DialogTitle>{entry.name} 预览</DialogTitle>
        <DialogDescription>{entry.library} · {entry.category}</DialogDescription>
        {entry.demo && <a className="inline-flex w-fit items-center gap-1 text-sm underline underline-offset-4" href={entry.demo} target="_blank" rel="noreferrer">
          打开官方 Demo <ExternalLink size={14} aria-hidden="true" />
        </a>}
        {entry.adapted && !adapted && <Button variant="secondary" className="w-fit" onClick={() => setAdapted(true)}>打开站内适配预览</Button>}
        {document && <>
          <p className="text-sm text-muted-foreground">UI Lab Adapted Preview · 使用隔离的本地 HTML 和 CSS</p>
          <div className="flex flex-wrap items-center gap-3">
            <label className="text-sm">预览尺寸 <select className="ml-2 rounded-md border border-border bg-background p-1" value={size}
              onChange={(event) => setSize(event.target.value as keyof typeof sizes)}>
              {Object.keys(sizes).map((value) => <option key={value}>{value}</option>)}
            </select></label>
            {entry.id === "shadcn-ui/button" && <label className="text-sm">预览状态 <select className="ml-2 rounded-md border border-border bg-background p-1" value={state}
              onChange={(event) => setState(event.target.value)}>
              {buttonStates.map((value) => <option key={value}>{value}</option>)}
            </select></label>}
          </div>
          {failed ? <div role="alert"><p>站内预览加载失败。</p><Button onClick={() => setFailed(false)}>重试预览</Button></div>
            : <div className="max-w-full overflow-x-auto rounded-lg border border-border">
              <iframe title={`${entry.name} 站内适配预览`} sandbox="" srcDoc={document} onError={() => setFailed(true)}
                className="block h-56 border-0" style={{ width: sizes[size] }} />
            </div>}
        </>}
      </DialogContent>
    </Dialog>
  );
}
