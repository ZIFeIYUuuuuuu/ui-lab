"use client";

import type { ReactNode } from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export const CANVAS_TOOLTIP_DELAY_MS = 300;

function CanvasTooltipArrow() {
  return (
    <svg
      data-canvas-tooltip-arrow
      width={12}
      height={6}
      viewBox="0 0 30 10"
      preserveAspectRatio="none"
      className="z-50 block"
    >
      <path d="M0 0 L15 10 L30 0 Z" fill="#202020" />
      <path
        d="M0 0 L15 10 L30 0"
        fill="none"
        stroke="var(--border)"
        strokeWidth={1}
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

interface CanvasTooltipProps {
  label: string;
  children: ReactNode;
  disabled?: boolean;
}

export function CanvasTooltip({ label, children, disabled = false }: CanvasTooltipProps) {
  return (
    <Tooltip delayDuration={CANVAS_TOOLTIP_DELAY_MS}>
      <TooltipTrigger asChild>
        <span className={cn("inline-flex", disabled && "cursor-not-allowed [&>*]:pointer-events-none")}>
          {children}
        </span>
      </TooltipTrigger>
      <TooltipContent
        side="top"
        sideOffset={6}
        className="canvas-floating-chrome border border-border text-[#F5F5F5] shadow-lg"
        arrow={<CanvasTooltipArrow />}
      >
        {label}
        <span
          aria-hidden
          data-canvas-tooltip-arrow-border-mask
          className="pointer-events-none absolute bottom-0 left-1/2 h-px w-3 -translate-x-1/2 bg-[#202020]"
        />
      </TooltipContent>
    </Tooltip>
  );
}
