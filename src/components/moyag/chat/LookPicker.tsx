"use client";

import { useEffect, useRef } from "react";
import { Aperture, Check, X } from "@/components/moyag/icons";
import { groupedLooks } from "@/lib/looks/catalog-view";
import type { Look } from "@/lib/looks/types";

/**
 * 画面风格:chip + 面板,**分成两个导出**。
 *
 * 为什么拆开:面板必须挂在输入框容器上(`absolute bottom-full left-0 right-0`),
 * 与 SkillsPopup 同一模式 —— 挂在 chip 自己身上会让面板从 chip 的左/右边缘起算宽度,
 * 一旦 chip 偏右就顶出聊天面板被裁掉(实测:金属光泽/大理石平铺/上身局部 全被切掉半个字)。
 * 挂在容器上则宽度天然等于输入框宽度,左右都不可能溢出,也不必猜面板有多宽。
 *
 * ⚠️双主题恒色一律用任意值十六进制:theme-light.css 有翻转表,语义色类会被翻掉(仓库既有教训)。
 * ⚠️分组与顺序全部来自 catalog-view(已有测试),这里只负责渲染 —— 本仓 vitest 是
 *    environment:"node" 且没装 jsdom,组件跑不了测试,所以**逻辑一律不许写在这里**。
 */

/** chip 上的标记:面板判"点的是不是我自己的开关"时用,避免点 chip 反而被判成点外面而立刻关掉 */
const CHIP_MARK = "data-look-chip";

export interface LookChipProps {
  selected: Look | null;
  open: boolean;
  onToggle: () => void;
  disabled?: boolean;
  /**
   * 本轮的发送档位**既不走 Agent 路由、也不走电商套图路由**(即图像/视频直出档),
   * 风格不会生效。⚠️电商套图**现在会生效**(与 agent 同一个 resolveStyleContext),别再把它算进这里。此时 chip 必须自己说明白 —— 显示着风格却什么都不做,
   * 正是「只改尺寸却被换白底」「说已生成其实没有」同一类:界面宣称了系统没做的事。
   * ⚠️只变外观**不禁用**:选择按画布记着,用户切回 Agent 就该还在,不该逼他重挑。
   */
  inactive?: boolean;
}

export function LookChip({ selected, open, onToggle, disabled, inactive }: LookChipProps) {
  const active = Boolean(selected);
  const live = active && !inactive;
  return (
    <button
      {...{ [CHIP_MARK]: "" }}
      type="button"
      disabled={disabled}
      onClick={onToggle}
      aria-expanded={open}
      aria-haspopup="dialog"
      title={
        inactive
          ? `${active ? `已选「${selected!.name}」,但` : ""}当前发送档位不带画面风格。切到 Agent 档再发即可生效`
          : active
            ? `本画布出图按「${selected!.name}」的画面风格(白底主图与尺寸标注按平台规则不上风格,视频暂不带)。点击更换或取消`
            : "选一个画面风格:光线、背景、机位、调子。选了之后本画布出图都按它来"
      }
      className={`flex max-w-[220px] items-center gap-1 rounded-full border py-0.5 pl-2 pr-2 text-[11px] transition-colors disabled:opacity-50 ${
        live
          ? "border-[#E87D70]/60 bg-[#C94E58]/15 text-[#E87D70]"
          : inactive
            ? "border-dashed border-[#C94E58]/40 bg-transparent text-[#E87D70]/60"
            : "border-[#C94E58]/45 bg-transparent text-[#E87D70]/80 hover:text-[#E87D70]"
      }`}
    >
      <Aperture className="size-3 shrink-0" />
      <span className="min-w-0 truncate">{active ? `风格 · ${selected!.name}` : "画面风格"}</span>
    </button>
  );
}

export interface LookPanelProps {
  value: string | null;
  onPick: (lookId: string | null) => void;
  onClose: () => void;
}

/**
 * 选项 chip 的样式**只此一处**。
 * 「不指定」与 48 条风格是同一类东西 —— 都是"选哪个"的选项、不是命令 ——
 * 所以必须长得一模一样。各写各的迟早漂成两种控件,用户就得分别学两次。
 */
function chipClass(on: boolean): string {
  return `flex items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] transition-colors ${
    on
      ? "border-[#E87D70] bg-[#C94E58]/20 font-medium text-[#E87D70]"
      : "border-border bg-transparent text-foreground hover:border-[#E87D70]/60 hover:bg-[#C94E58]/10 hover:text-[#E87D70]"
  }`;
}

export function LookPanel({ value, onPick, onClose }: LookPanelProps) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
    };
    const onDown = (e: MouseEvent) => {
      const t = e.target as HTMLElement | null;
      // 点 chip 本身不算"点外面":否则 chip 的 toggle 会被这里先关一次,变成怎么点都打不开
      if (t?.closest(`[${CHIP_MARK}]`)) return;
      if (ref.current && !ref.current.contains(t as Node)) onClose();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDown);
    };
  }, [onClose]);

  const groups = groupedLooks();

  return (
    <div
      ref={ref}
      role="dialog"
      aria-label="画面风格"
      className="flex max-h-[420px] flex-col overflow-hidden rounded-lg border border-border bg-background/95 shadow-xl backdrop-blur-xl"
    >
      <div className="flex h-11 shrink-0 items-center gap-2 border-b border-border px-3">
        <Aperture className="size-4 text-[#E87D70]" />
        <div className="min-w-0 flex-1 text-sm font-semibold text-popover-foreground">画面风格</div>
        <button
          type="button"
          onClick={onClose}
          aria-label="关闭"
          className="grid size-7 shrink-0 place-items-center rounded-lg text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <X className="size-4" />
        </button>
      </div>

      {/* 固定副栏 —— **不跟着列表滚走**:选项列表有 48 条,滚到「氛围光影」时若还想取消,
          得一路滚回顶部才够得着。「不指定」是随时都该在手边的那一个。 */}
      <div className="shrink-0 border-b border-border px-3 py-2.5">
        <p className="mb-2 text-[11px] leading-relaxed text-muted-foreground">
          选定后本画布出图都按它来。白底主图与尺寸标注按平台规则不上风格,视频暂不带。
        </p>
        <button
          type="button"
          aria-pressed={!value}
          data-look-id=""
          onClick={() => onPick(null)}
          title="不指定画面风格:出图只按你的描述与品牌设定来"
          className={chipClass(!value)}
        >
          {!value && <Check className="size-3 shrink-0" />}
          不指定
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-3">
        {groups.map((group) => (
          <section key={group.category} className="mb-3 last:mb-0">
            <div className="mb-1.5 flex items-center gap-2">
              <span className="text-[11px] font-medium text-foreground">{group.category}</span>
              <span className="h-px flex-1 bg-border" />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {group.looks.map((look) => {
                const on = look.id === value;
                return (
                  <button
                    key={look.id}
                    type="button"
                    aria-pressed={on}
                    data-look-id={look.id}
                    onClick={() => onPick(look.id)}
                    title={look.terms.join("、")}
                    className={chipClass(on)}
                  >
                    {on && <Check className="size-3 shrink-0" />}
                    {look.name}
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
