"use client";

/**
 * The manual dialog, generalised from the one that lived inside CanvasDock so every page
 * can have one. Content comes from lib/help/manuals; this file only renders it.
 */

import { useEffect } from "react";
import { Sparkles, X } from "@/components/moyag/icons";
import type { Manual } from "@/lib/help/manuals";
// From the pure module, not the overlay component: importing the whole overlay for one
// string is exactly what tour-state.ts warns against.
import { GUIDED_START_EVENT } from "@/lib/canvas/guided-first-image";

export function HelpModal({
  manual,
  onClose,
  /**
   * Overrides manual.guidedEntry. The Dock renders on 项目库 / 个人中心 / 剪辑中心自动页签
   * too, and GuidedFirstImage only mounts on the canvas — offering the button anywhere else
   * would dispatch an event with no listener, i.e. a button that does nothing.
   */
  guidedEntry,
}: {
  manual: Manual;
  onClose: () => void;
  guidedEntry?: boolean;
}) {
  const showGuided = guidedEntry ?? manual.guidedEntry;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[70] grid place-items-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={manual.title}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        // glass-surface:近实底+blur 玻璃面(比 bg-card 6% alpha 更实,叠黑幕上仍清晰;车F 收编)
        className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl glass-surface p-6 text-foreground"
      >
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="size-5 text-[#E87D70]" />
            <h2 className="text-base font-bold">{manual.title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭"
            className="grid size-8 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="space-y-4 text-[13px] leading-relaxed text-muted-foreground">
          {manual.sections.map((section) => (
            <div key={section.title}>
              <h3 className="mb-1.5 text-[13px] font-semibold text-foreground">{section.title}</h3>
              <ul className="ml-4 list-disc space-y-1 marker:text-[#E87D70]">
                {section.items.map((item) => (
                  <li key={item.text}>
                    {item.term && <b className="text-foreground">{item.term}</b>}
                    {item.term ? "：" : ""}
                    {item.text}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1">
            {showGuided && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  window.dispatchEvent(new CustomEvent(GUIDED_START_EVENT));
                }}
                className="rounded-lg px-3 py-2 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                带我做一遍
              </button>
            )}
            {manual.restartEvent && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  window.dispatchEvent(new CustomEvent(manual.restartEvent!));
                }}
                className="rounded-lg px-3 py-2 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                重看本页引导
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-primary px-4 py-2 text-xs font-medium text-primary-foreground transition-colors hover:brightness-110"
          >
            知道了
          </button>
        </div>
      </div>
    </div>
  );
}
