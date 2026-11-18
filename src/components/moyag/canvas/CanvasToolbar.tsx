"use client";

import { useEffect, useRef, useState, type ComponentType } from "react";
import {
  ChevronUp,
  Circle,
  Diamond,
  Film,
  Frame,
  Hexagon,
  Hand,
  Image,
  MousePointer2,
  PenLine,
  Square,
  Star,
  TextCursorInput,
  Type,
  Upload,
  VectorSquare,
} from "@/components/moyag/icons";
import { CanvasTooltip } from "./CanvasTooltip";

type Icon = ComponentType<{ className?: string }>;

interface MenuItem {
  action: string;
  label: string;
  keyHint?: string;
  Icon: Icon;
}

interface Tool {
  id: string;
  title: string;
  Icon: Icon;
  ai?: boolean;
  menu?: MenuItem[];
}

interface CanvasToolbarProps {
  activeTool: string;
  onTool: (action: string) => void;
}

const UPLOAD_MENU: MenuItem[] = [
  { action: "upload-image", label: "图片", Icon: Image },
  { action: "upload-video", label: "视频", Icon: Film },
];

const SHAPE_MENU: MenuItem[] = [
  { action: "shape-rect", label: "矩形", keyHint: "R", Icon: Square },
  { action: "shape-ellipse", label: "椭圆", keyHint: "O", Icon: Circle },
  { action: "shape-diamond", label: "菱形", Icon: Diamond },
  { action: "shape-line", label: "线条", keyHint: "L", Icon: PenLine },
  { action: "shape-arrow", label: "箭头", Icon: VectorSquare },
  { action: "shape-polygon", label: "多边形", Icon: Hexagon },
  { action: "shape-star", label: "星形", Icon: Star },
];

const FRAME_MENU: MenuItem[] = [
  { action: "frame", label: "自由画板", keyHint: "F", Icon: Frame },
  { action: "frame-1-1", label: "1:1", Icon: Square },
  { action: "frame-9-16", label: "9:16", Icon: Frame },
  { action: "frame-16-9", label: "16:9", Icon: Frame },
  { action: "frame-a4", label: "A4", Icon: Frame },
  { action: "frame-web", label: "网页", Icon: Frame },
];

const LEFT_TOOLS: Tool[] = [
  { id: "select", title: "选择 / 移动", Icon: MousePointer2 },
  { id: "mark", title: "标注", Icon: VectorSquare },
  { id: "upload", title: "上传", Icon: Upload, menu: UPLOAD_MENU },
  { id: "frame", title: "画板", Icon: Frame, menu: FRAME_MENU },
  { id: "shape", title: "图形", Icon: Square, menu: SHAPE_MENU },
  { id: "pen", title: "画笔", Icon: PenLine },
  { id: "text", title: "文字", Icon: Type },
];

const AI_TOOLS: Tool[] = [
  { id: "ai-image", title: "AI 图片", Icon: Image, ai: true },
  { id: "ai-video", title: "AI 视频", Icon: Film, ai: true },
  { id: "ai-text", title: "AI 文字", Icon: TextCursorInput, ai: true },
];

function activeGroup(action: string): string {
  if (action === "move") return "select";
  if (action.startsWith("upload-")) return "upload";
  if (action.startsWith("shape-")) return "shape";
  if (action.startsWith("frame")) return "frame";
  return action;
}

export function CanvasToolbar({ activeTool, onTool }: CanvasToolbarProps) {
  const [open, setOpen] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const active = activeGroup(activeTool);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(null);
    };
    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, [open]);

  const pick = (toolId: string, action: string) => {
    setOpen(null);
    onTool(action);
  };

  const renderTool = (tool: Tool) => {
    const isActive = active === tool.id;
    // 选择/移动是两个**持续生效的模式**(改变此后每一次拖拽的含义),组按钮必须显示当前是哪一个,
    // 否则高亮方块两态长得一样、用户看不出自己在小手还是箭头。形状/画板那些是「下一次放置什么」,
    // 不是模式,组图标保持不变。
    const ToolIcon = tool.id === "select" && activeTool === "move" ? Hand : tool.Icon;
    // 选择/移动改成「点击即切换」:不再弹二级菜单,单击在选择↔移动间来回切(从别的工具进来先落到选择)。
    const handleClick = () => {
      if (tool.id === "select") {
        pick(tool.id, activeTool === "select" ? "move" : "select");
      } else if (tool.menu) {
        setOpen((current) => (current === tool.id ? null : tool.id));
      } else {
        pick(tool.id, tool.id);
      }
    };
    return (
      <div key={tool.id} className="relative">
        {tool.menu && open === tool.id && (
          <div
            className={`absolute bottom-full left-1/2 mb-2 -translate-x-1/2 rounded-lg border border-border bg-popover p-1.5 text-popover-foreground shadow-lg ${
              tool.id === "shape" || tool.id === "frame" ? "grid w-[220px] grid-cols-2 gap-0.5" : "min-w-[156px]"
            }`}
          >
            {tool.menu.map((item) => (
              <button
                key={item.action}
                type="button"
                onMouseDown={(event) => event.stopPropagation()}
                onClick={() => pick(tool.id, item.action)}
                className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-xs transition-colors hover:bg-accent"
              >
                <item.Icon className="size-4 shrink-0 text-muted-foreground" />
                <span className="min-w-0 flex-1 truncate">{item.label}</span>
                {item.keyHint && <span className="text-[10px] text-muted-foreground">{item.keyHint}</span>}
              </button>
            ))}
          </div>
        )}
        <CanvasTooltip label={tool.title}>
          <button
            type="button"
            aria-label={tool.title}
            data-canvas-tool={tool.id}
            onClick={handleClick}
            className={`relative grid size-10 place-items-center rounded-lg transition-all duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:-translate-y-0.5 hover:scale-110 active:scale-95 ${
              isActive || open === tool.id ? "bg-foreground/10 text-foreground" : "text-foreground hover:bg-accent"
            }`}
          >
            <ToolIcon className="size-5" />
            {tool.menu && <ChevronUp className="absolute bottom-0.5 right-0.5 size-3 opacity-60" />}
          </button>
        </CanvasTooltip>
      </div>
    );
  };

  return (
    <div
      ref={rootRef}
      data-canvas-bottom-toolbar
      className="canvas-floating-chrome pointer-events-auto flex items-center gap-1 rounded-xl border border-border px-2 py-1.5 shadow-lg"
    >
      {LEFT_TOOLS.map(renderTool)}
      <span className="mx-1 h-6 w-px bg-border" />
      {AI_TOOLS.map(renderTool)}
    </div>
  );
}
