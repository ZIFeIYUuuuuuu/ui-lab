"use client";

import { useState, type ReactNode } from "react";
import ChevronDown from "lucide-react/dist/esm/icons/chevron-down.js";

import { ThinkingPill } from "@/components/moyag/fx/ThinkingOrb";
import { cn } from "@/lib/utils";

export type ThinkingProcessStep = Readonly<{
  id: string;
  step?: string;
  content?: string;
}>;

/**
 * Shared public thinking disclosure for the canvas, clip center and 3D chat.
 * It expands while work is active, collapses when the turn completes, and
 * leaves the final assistant answer as the visible conclusion below it.
 */
export function ThinkingProcess({
  steps,
  active,
  footer,
  className,
}: {
  steps: readonly ThinkingProcessStep[];
  active: boolean;
  footer?: ReactNode;
  className?: string;
}) {
  const [disclosure, setDisclosure] = useState<{ active: boolean; open: boolean }>({ active, open: active });
  if (disclosure.active !== active) {
    setDisclosure({ active, open: active });
  }
  const open = disclosure.open;
  const setOpen = (next: boolean | ((current: boolean) => boolean)) => {
    setDisclosure((current) => ({
      active: current.active,
      open: typeof next === "function" ? next(current.open) : next,
    }));
  };

  return <div data-thinking-chain data-thinking-active={active ? "true" : "false"} className={cn("w-fit max-w-full text-xs", className)}>
    <button
      data-thinking-summary
      type="button"
      aria-expanded={open}
      aria-label={active ? "思考过程进行中" : `思考过程，共 ${steps.length} 步`}
      onClick={() => {
        if (!active) setOpen((current) => !current);
      }}
      className={cn("flex max-w-full items-center gap-2 bg-transparent p-0 text-left text-muted-foreground outline-none", active ? "cursor-default" : "cursor-pointer hover:text-foreground")}
    >
      {active
        ? <span data-thinking-orb><ThinkingPill size="sm" label="Thinking…" /></span>
        : <>
          <span className="font-medium">思考过程（{steps.length} 步）</span>
          <ChevronDown className={cn("size-3.5 shrink-0 transition-transform motion-reduce:transition-none", open && "rotate-180")} aria-hidden="true" />
        </>}
    </button>
    {open ? <div data-thinking-summary-content className="mt-2 space-y-1.5">
      {steps.map((step) => <div key={step.id} data-thinking-step={step.step || ""} className="flex gap-2 px-0.5 py-0.5">
        <span className="shrink-0 font-medium text-foreground">{step.step || "步骤"}</span>
        {step.content ? <span className="min-w-0 flex-1 break-words text-muted-foreground">{step.content}</span> : null}
      </div>)}
      {footer}
    </div> : null}
  </div>;
}
