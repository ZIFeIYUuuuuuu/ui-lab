"use client";

import { useEffect, useRef } from "react";
import { Check, Loader2, Palette, X } from "@/components/moyag/icons";
import { brandChipLabel, type BrandMenuModel } from "@/lib/brands/composer-menu";

/**
 * 品牌:chip + 面板,**分成两个导出**,形状照 LookPicker。
 *
 * 面板必须挂在输入框容器上(`absolute bottom-full left-0 right-0`)——挂在 chip 自己身上
 * 会让面板宽度从 chip 边缘起算,chip 偏右时直接被聊天面板裁掉(Look 那边实测过)。
 *
 * ⚠️面板**不自己拉数据**:关闭即卸载,fetch 放进来等于每次展开都重拉;而且拉取状态归它管的话,
 *   「逻辑一律不写在组件里」就守不住(本仓 vitest 是 node 环境、没装 jsdom,组件跑不了测试)。
 * ⚠️双主题恒色一律用任意值十六进制:theme-light.css 有翻转表,语义色类会被翻掉(仓库既有教训)。
 */

/** chip 上的标记:面板判"点的是不是我自己的开关"时用,避免点 chip 反被判成点外面而立刻关掉 */
const CHIP_MARK = "data-brand-chip";

export interface BrandChipProps {
  /** 服务端解析出的**实际在用**的品牌;null=没有(未绑定/多品牌无默认/无品牌) */
  applied: { id: string; name: string } | null;
  brandOff: boolean;
  open: boolean;
  onToggle: () => void;
  disabled?: boolean;
  /**
   * 本轮发送档位根本不走 Agent 路由,品牌不会生效。此时 chip 必须自己说明白 ——
   * 显示着品牌却什么都不做,正是「界面宣称了系统没做的事」这一类。
   * ⚠️只变外观**不禁用**:让用户仍能改选,切回 Agent 档就该生效。
   */
  inactive?: boolean;
}

export function BrandChip({ applied, brandOff, open, onToggle, disabled, inactive }: BrandChipProps) {
  const live = Boolean(applied) && !brandOff && !inactive;
  const label = brandChipLabel(applied, brandOff);
  return (
    <button
      {...{ [CHIP_MARK]: "" }}
      {...(applied ? { "data-applied-brand": applied.id } : {})}
      type="button"
      disabled={disabled}
      onClick={onToggle}
      aria-expanded={open}
      aria-haspopup="dialog"
      title={
        inactive
          ? `${applied ? `已绑定「${applied.name}」,但` : ""}当前发送档位不带品牌。切到 Agent 档再发即可生效`
          : brandOff
            ? `本画布已关闭品牌风格${applied ? `(项目绑定的是「${applied.name}」)` : ""}。点击换一个品牌或恢复`
            : applied
              ? `方案与文案会参考「${applied.name}」的品牌设定,对话出图与电商套图带品牌配色(白底主图与尺寸标注按平台规则不上色,视频暂未接入)。点击更换品牌`
              : "选一个品牌:出图配色与文案调性都按它来"
      }
      className={`flex max-w-[220px] items-center gap-1 rounded-full border py-0.5 pl-2 pr-2 text-[11px] transition-colors disabled:opacity-50 ${
        live
          ? "border-[#E87D70]/60 bg-[#C94E58]/15 text-[#E87D70]"
          : inactive
            ? "border-dashed border-[#C94E58]/40 bg-transparent text-[#E87D70]/60"
            : "border-[#C94E58]/45 bg-transparent text-[#E87D70]/80 hover:text-[#E87D70]"
      }`}
    >
      <Palette className="size-3 shrink-0" />
      <span className="min-w-0 truncate">{label}</span>
    </button>
  );
}

export interface BrandPanelProps {
  model: BrandMenuModel;
  loading: boolean;
  error: boolean;
  onPick: (brandId: string | null) => void;
  onClose: () => void;
  /**
   * 发送途中禁用选项。chip 上的 `disabled` 只挡「打开面板」,挡不住**已经开着**的面板 ——
   * 而绑定成功会重载画布(retryNonce),流式出图中途卸载 CanvasFlow 会丢图**而积分已扣**。
   * 鼠标走不到这一步(点发送即 mousedown 关面板),键盘可以,所以这里必须自己也挡一道。
   */
  disabled?: boolean;
}

/**
 * 选项 chip 的样式**只此一处**。「不使用品牌」与各个品牌是同一类东西 ——
 * 都是"选哪个"的选项 —— 所以必须长得一模一样,各写各的迟早漂成两种控件。
 */
function chipClass(on: boolean): string {
  return `flex items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
    on
      ? "border-[#E87D70] bg-[#C94E58]/20 font-medium text-[#E87D70]"
      : "border-border bg-transparent text-foreground hover:border-[#E87D70]/60 hover:bg-[#C94E58]/10 hover:text-[#E87D70]"
  }`;
}

export function BrandPanel({ model, loading, error, onPick, onClose, disabled }: BrandPanelProps) {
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

  return (
    <div
      ref={ref}
      role="dialog"
      aria-label="品牌"
      className="flex max-h-[420px] flex-col overflow-hidden rounded-lg border border-border bg-background/95 shadow-xl backdrop-blur-xl"
    >
      <div className="flex h-11 shrink-0 items-center gap-2 border-b border-border px-3">
        <Palette className="size-4 text-[#E87D70]" />
        <div className="min-w-0 flex-1 text-sm font-semibold text-popover-foreground">品牌</div>
        <button
          type="button"
          onClick={onClose}
          aria-label="关闭"
          className="grid size-7 shrink-0 place-items-center rounded-lg text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <X className="size-4" />
        </button>
      </div>

      {/* 固定副栏 —— 「不使用品牌」不跟着列表滚走,随时够得着 */}
      <div className="shrink-0 border-b border-border px-3 py-2.5">
        {/* ⚠️这里是 JSX 文本,不是 markdown:要加粗必须用 <strong>,写 **…** 会原样显示两串星号 */}
        {/* 文案必须与「无状态入场」一致(CanvasChatPanel 的 brandOff/lookId 初值):进/切画布一律回到
            「不使用品牌」,选中只对当前画布这次会话生效。旧文案承诺"换画布也还是它"=界面宣称了系统没做的事。 */}
        <p className="mb-2 text-[11px] leading-relaxed text-muted-foreground">
          品牌绑定记在<strong className="font-medium text-foreground">整个项目</strong>上;但每次进入或切换画布都先回到「不使用品牌」,在<strong className="font-medium text-foreground">本画布选中后</strong>出图与文案才按它来。企业资料也只在选中品牌后才会被对话参考。
        </p>
        <button
          type="button"
          aria-pressed={model.none.checked}
          data-brand-id=""
          disabled={disabled}
          onClick={() => onPick(null)}
          title={disabled ? "生成中,先等这一轮结束" : "本画布不带品牌:出图只按你的描述与画面风格来,企业资料也不参考"}
          className={chipClass(model.none.checked)}
        >
          {model.none.checked && <Check className="size-3 shrink-0" />}
          {model.none.name}
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-3">
        {loading ? (
          <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
            <Loader2 className="size-3.5 animate-spin" /> 加载品牌库…
          </div>
        ) : error ? (
          <div className="text-[11px] text-destructive">品牌库加载失败,关闭后重试</div>
        ) : model.empty ? (
          <p className="text-[11px] leading-relaxed text-muted-foreground">
            还没有品牌套件。到左侧 Dock「③ 品牌库」创建;传过产品目录等文档的话,品牌库页的「传文档建品牌」能一键生成。
            <strong className="font-medium text-foreground">选中品牌后,对话才会参考你上传的企业资料。</strong>
          </p>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {model.brands.map((b) => (
              <button
                key={b.id}
                type="button"
                aria-pressed={b.checked}
                data-brand-id={b.id}
                disabled={disabled}
                onClick={() => onPick(b.id)}
                title={disabled ? "生成中,先等这一轮结束" : `本项目出图与文案按「${b.name}」来`}
                className={chipClass(b.checked)}
              >
                {b.checked ? (
                  <Check className="size-3 shrink-0" />
                ) : (
                  <span className="size-2.5 shrink-0 rounded-full border border-border" style={{ background: b.swatch ?? "#9ca3af" }} />
                )}
                {b.name}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
