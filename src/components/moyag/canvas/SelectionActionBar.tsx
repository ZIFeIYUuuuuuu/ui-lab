"use client";

import { Group } from "lucide-react";
import { Download, Trash2 } from "@/components/moyag/icons";
import { cn } from "@/lib/utils";
import { CanvasTooltip } from "./CanvasTooltip";

interface SelectionActionBarProps {
  count: number;
  onGroup: () => void;
  onExport: () => void;
  onDelete: () => void;
}

const BUTTON =
  "grid size-7 place-items-center rounded-md text-[#F5F5F5] transition-colors hover:bg-white/12 hover:text-white";

export function SelectionActionBar({ count, onGroup, onExport, onDelete }: SelectionActionBarProps) {
  return (
    <div
      data-canvas-selection-action-bar
      className="canvas-floating-chrome pointer-events-auto absolute left-1/2 top-3 z-50 flex h-10 -translate-x-1/2 items-center gap-1 rounded-lg border border-border px-1.5 shadow-lg"
    >
      <span className="px-2 text-xs font-medium text-[#F5F5F5]">已选 {count} 项</span>
      <span className="mx-0.5 h-5 w-px bg-border" />
      <CanvasTooltip label="编组" disabled={count < 2}>
        <button type="button" aria-label="编组" onClick={onGroup} disabled={count < 2} className={cn(BUTTON, "disabled:opacity-35")}>
          <Group className="size-4" />
        </button>
      </CanvasTooltip>
      <CanvasTooltip label="导出所选素材">
        <button type="button" aria-label="导出所选素材" onClick={onExport} className={BUTTON}>
          <Download className="size-4" />
        </button>
      </CanvasTooltip>
      <CanvasTooltip label="删除所选">
        <button type="button" aria-label="删除所选" onClick={onDelete} className={cn(BUTTON, "hover:bg-red-500/18 hover:text-red-300")}>
          <Trash2 className="size-4" />
        </button>
      </CanvasTooltip>
    </div>
  );
}
