"use client";

/**
 * 创意库引用卡片 — 对话输入区上方(composer)与 user 消息气泡内(bubble)两用。
 * 视觉:缩略图(灵感条目)或分类图标(脚本/场景/平台,与创意库 tab 图标一致) + 标题 + 分类副标题;
 * composer 形态带 X 移除键。纯展示组件,数据即 CreativeRefMeta(displayText 由气泡正文渲染,不在卡内)。
 */

import { Images, LayoutGrid, ScrollText, X } from "@/components/moyag/icons";
import type { CreativeRefKind, CreativeRefMeta } from "@/lib/canvas/creative-ref";

const KIND_LABELS: Record<CreativeRefKind, string> = {
  script: "创意脚本",
  inspiration: "灵感库",
  scene: "场景模板",
  platform: "平台规范",
};

const KIND_ICONS: Record<CreativeRefKind, typeof ScrollText> = {
  script: ScrollText,
  inspiration: Images,
  scene: LayoutGrid,
  platform: LayoutGrid,
};

interface CreativeRefCardProps {
  refMeta: Pick<CreativeRefMeta, "kind" | "title" | "category" | "thumbUrl">;
  /** 传了就显示移除键(composer 形态) */
  onRemove?: () => void;
  /** bubble=嵌在 primary 底色的 user 气泡内,用半透明白系配色 */
  tone?: "composer" | "bubble";
}

export function CreativeRefCard({ refMeta, onRemove, tone = "composer" }: CreativeRefCardProps) {
  const Icon = KIND_ICONS[refMeta.kind];
  const subtitle = refMeta.category || KIND_LABELS[refMeta.kind];
  const bubble = tone === "bubble";
  return (
    <div
      data-creative-ref-card={refMeta.kind}
      className={
        bubble
          ? "flex items-center gap-2 rounded-lg bg-white/15 px-2 py-1.5"
          : "flex items-center gap-2 rounded-lg border border-border bg-card px-2 py-1.5 shadow-sm"
      }
    >
      {refMeta.thumbUrl ? (
        <img src={refMeta.thumbUrl} alt="" className="size-8 shrink-0 rounded-md object-cover" draggable={false} />
      ) : (
        <span
          className={`grid size-8 shrink-0 place-items-center rounded-md ${
            bubble ? "bg-white/20 text-primary-foreground" : "bg-foreground/[0.06] text-muted-foreground"
          }`}
        >
          <Icon className="size-4" />
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className={`block truncate text-xs font-medium ${bubble ? "text-primary-foreground" : "text-foreground"}`}>
          {refMeta.title}
        </span>
        <span className={`block truncate text-[10px] ${bubble ? "text-primary-foreground/75" : "text-muted-foreground"}`}>
          {subtitle}
        </span>
      </span>
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          title="移除引用"
          aria-label="移除引用"
          className="grid size-5 shrink-0 place-items-center rounded text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <X className="size-3.5" />
        </button>
      )}
    </div>
  );
}
