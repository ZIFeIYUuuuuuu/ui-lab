"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, Type, X } from "@/components/moyag/icons";
import { FONT_OUTPUT_SIZE, FONT_STYLE_PRESETS } from "@/lib/font/prompt";

// AI 字体生成器「撰写浮窗」— 迁移自生产 FontComposer,交互与 GeneratorComposer 同构:
// 非模态、点浮窗外/Esc 关闭、不点「生成」零落地零消耗。

export interface FontGenerateParams {
  text: string;
  styleName?: string;
}

interface FontComposerProps {
  onGenerate: (params: FontGenerateParams) => void;
  onClose: () => void;
  busy?: boolean;
}

export function FontComposer({ onGenerate, onClose, busy }: FontComposerProps) {
  const [text, setText] = useState("");
  const [style, setStyle] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) onClose();
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKey);
    };
  }, [onClose]);

  const submit = () => {
    const t = text.trim();
    if (!t || busy) return;
    onGenerate({ text: t, styleName: style.trim() || undefined });
  };

  return (
    <div
      ref={rootRef}
      data-font-composer
      className="pointer-events-auto absolute bottom-28 left-1/2 z-50 w-[360px] max-w-[92vw] -translate-x-1/2 overflow-hidden rounded-lg border border-border bg-card text-foreground shadow-xl"
    >
      <div className="flex h-11 items-center justify-between border-b border-border px-3">
        <div className="flex min-w-0 items-center gap-2 text-[13px] font-semibold">
                    <span>AI 字体</span>
          <span className="text-[11px] font-normal tabular-nums text-muted-foreground">
            {FONT_OUTPUT_SIZE}x{FONT_OUTPUT_SIZE}
          </span>
        </div>
        <button type="button" title="关闭" onClick={onClose} className="grid size-7 place-items-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground">
          <X className="size-4" />
        </button>
      </div>

      <div className="space-y-2.5 p-3">
        <textarea
          autoFocus
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
              event.preventDefault();
              submit();
            }
          }}
          rows={2}
          placeholder="输入要生成的文字，如「福气」「新年快乐」(Ctrl/⌘+Enter 生成)"
          className="w-full resize-none rounded-md border border-border bg-background px-3 py-2 text-[13px] outline-none focus:border-[#E87D70]"
        />

        <input
          value={style}
          onChange={(event) => setStyle(event.target.value)}
          placeholder="字体风格(可选)，如 书法 / 优雅宋体"
          className="w-full rounded-md border border-border bg-background px-3 py-2 text-[13px] outline-none focus:border-[#E87D70]"
        />
        <div className="flex flex-wrap items-center gap-1">
          {FONT_STYLE_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setStyle((current) => (current === preset ? "" : preset))}
              className={`rounded-md px-2 py-0.5 text-[11px] transition-colors ${
                style === preset ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              {preset}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={submit}
          disabled={!text.trim() || busy}
          className="flex h-9 w-full items-center justify-center gap-2 rounded-md bg-primary px-3 text-[13px] font-medium text-primary-foreground transition-opacity disabled:opacity-50"
        >
          {busy ? <Loader2 className="size-4 animate-spin" /> : <Type className="size-4" />}
          生成字体
        </button>
        <p className="text-center text-[10px] text-muted-foreground">约 15 秒出图 · 不点「生成」不消耗、画布零落地</p>
      </div>
    </div>
  );
}
