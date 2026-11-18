"use client";

import {
  ArrowDown,
  ArrowUp,
  BringToFront,
  Download,
  Maximize2,
  MessageSquarePlus,
  LibraryBig,
  Scissors,
  Type,
  Wand2,
  SendToBack,
  Trash2,
  type LucideIcon,
} from "@/components/moyag/icons";
import { cn } from "@/lib/utils";
import { CanvasTooltip } from "./CanvasTooltip";

type Action = { id: string; label: string; hint?: string; icon: LucideIcon };

const ACTIONS: Action[] = [
  { id: "preview", label: "放大预览", hint: "放大预览", icon: Maximize2 },
  { id: "download", label: "下载", icon: Download },
  { id: "to-chat", label: "加到对话框", hint: "加到对话框", icon: MessageSquarePlus },
  { id: "to-project-media", label: "加入素材库", hint: "把生成视频加入项目素材库", icon: LibraryBig },
  { id: "cutout", label: "抠图", hint: "智能抠图（消耗积分）", icon: Scissors },
  { id: "edit-text", label: "改字", hint: "改图上的文字(不重新生成,不扣积分)", icon: Type },
  { id: "make-editable", label: "转可编辑", hint: "转成可改字版(生成一张干净底图,一次图价)", icon: Wand2 },
  { id: "back", label: "置底", hint: "置底 (Ctrl+Shift+[)", icon: SendToBack },
  { id: "backward", label: "下移", hint: "下移一层 (Ctrl+[)", icon: ArrowDown },
  { id: "forward", label: "上移", hint: "上移一层 (Ctrl+])", icon: ArrowUp },
  { id: "front", label: "置顶", hint: "置顶 (Ctrl+Shift+])", icon: BringToFront },
  { id: "delete", label: "删除", hint: "从画布删除（可撤销）", icon: Trash2 },
];

// 图层操作只有画布多图时才有意义(单图时 layer-order 直接 no-op),单图置灰避免误以为按钮坏了
const LAYER_ACTIONS = new Set(["back", "backward", "forward", "front"]);

interface ImageActionBarProps {
  left: number;
  top: number;
  onAction?: (id: string) => void;
  busy?: string | null;
  elementType?: string;
  /** 画布是否有多张可调层级的元素;单图时图层按钮置灰 */
  canLayer?: boolean;
  /** 当前选中节点是否可加入项目素材库(生成视频且能定位 VideoTask 时)。 */
  canStoreMaterial?: boolean;
  /**
   * 文字动作三态,由调用方从 asset.textContent 解出(parseComposeRecord 的 GET recompose):
   * - `editable`:合成过且留了底图 → 出「改字」(免费秒改);
   * - `convertible`:模型直出但存了转换配方 → 出「转可编辑」(一次图价出干净底图后可改);
   * - `none`(默认):两个都不出。
   * ⚠️不能操作的图上摆一个动不了的按钮,比没有更糟——所以默认两个都滤掉。
   */
  editState?: "editable" | "convertible" | "none";
}

export function ImageActionBar({ left, top, onAction, busy, elementType, canLayer, canStoreMaterial = false, editState = "none" }: ImageActionBarProps) {
  // 视频有自带控件,不出"抠图/放大预览";二次修改已改为节点上的铅笔标识(图片/视频通用)
  const base =
    elementType === "video"
      ? ACTIONS.filter((action) => action.id !== "cutout" && action.id !== "preview")
      : ACTIONS;
  // 文字动作三态:每态最多出一个,默认两个都滤掉(动不了的按钮比没有更糟)
  const actions = base.filter((action) => {
    if (action.id === "to-project-media") return canStoreMaterial && elementType === "video";
    if (action.id === "edit-text") return editState === "editable";
    if (action.id === "make-editable") return editState === "convertible";
    return true;
  });

  return (
    <div
      data-canvas-image-action-bar
      className="pointer-events-auto absolute z-50 flex h-10 -translate-x-1/2 items-center gap-1 rounded-lg bg-black/55 px-1.5 shadow-lg ring-1 ring-white/20 backdrop-blur-md"
      style={{ left, top }}
    >
      {actions.map((action) => {
        const Icon = action.icon;
        const layerDisabled = !canLayer && LAYER_ACTIONS.has(action.id);
        const disabled = busy === action.id || layerDisabled;
        return (
          <CanvasTooltip
            key={action.id}
            label={layerDisabled ? "只有一张图时无需调整层级" : action.hint || action.label}
            disabled={disabled}
          >
            <button
              data-image-action={action.id}
              type="button"
              aria-label={action.label}
              onMouseDown={(event) => event.stopPropagation()}
              onClick={(event) => {
                event.stopPropagation();
                onAction?.(action.id);
              }}
              disabled={disabled}
              className={cn(
                "grid size-7 place-items-center rounded-md text-white transition-colors hover:bg-white/20 hover:text-white disabled:opacity-40",
              )}
            >
              <Icon className="size-4" />
            </button>
          </CanvasTooltip>
        );
      })}
    </div>
  );
}
