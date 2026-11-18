"use client";

/**
 * 画布「资料库」覆盖面板(Dock ③ → 资料库) —— 画布内资料库的唯一入口。
 * 原为画布右侧栏(与 AI 对话分段切换),2026-07-20 收敛:右侧栏只留 AI 对话,本面板改为
 * absolute inset-0 刚好盖满无限画布(不越顶栏/右侧对话栏);Dock(z-40)与底部工具栏(z-35)
 * 仍浮其上 —— 再点 Dock ③「资料库」、点 X 或按 Esc 均可关闭,与创意库/品牌库面板同层级契约。
 * 内容(品牌资产/产品资料/公司资料/销售SOP)移植自生产版 LibraryPanel,用主题 token 表达,明暗两态都成立。
 * 落布统一走「+ 画布」按钮 → onAddToCanvas(拖拽已撤:面板盖满画布,拖出无处可落)。
 */
import { useEffect, useRef, useState, type ReactNode } from "react";
import { LibraryBig, X } from "@/components/moyag/icons";
import {
  DP_BRAND, DP_CATEGORIES, DP_COMPANY, DP_PRODUCTS, DP_SALES_SOP,
  type DPProduct,
} from "@/data/dreamparkLibrary";
import type { LibraryCanvasItem } from "@/lib/canvas/library";

type Section = "brand" | "product" | "company" | "sales";

interface CanvasLibraryPanelProps {
  onClose: () => void;
  onAddToCanvas?: (item: LibraryCanvasItem) => void;
  onOpenBrandLibrary?: () => void;
}

const TABS: Array<{ key: Section; title: string; icon: string }> = [
  { key: "brand", title: "品牌资产", icon: "🎨" },
  { key: "product", title: "产品资料", icon: "📦" },
  { key: "company", title: "公司资料", icon: "🏢" },
  { key: "sales", title: "销售 SOP", icon: "📋" },
];

export function CanvasLibraryPanel({ onClose, onAddToCanvas, onOpenBrandLibrary }: CanvasLibraryPanelProps) {
  const [section, setSection] = useState<Section>("product");
  const [cat, setCat] = useState<string>("全部");
  const [flash, setFlash] = useState<string | null>(null);
  const flashTimer = useRef<number | null>(null);

  // 挂载/卸载广播:Dock ③ 按钮以此常亮(面板可被 X/Esc 关掉,Dock 自己记不准)
  useEffect(() => {
    window.dispatchEvent(new CustomEvent("moyag:library-panel-state", { detail: { open: true } }));
    return () => {
      window.dispatchEvent(new CustomEvent("moyag:library-panel-state", { detail: { open: false } }));
    };
  }, []);

  // Esc 关闭(焦点在可输入元素时不响应,与创意库/品牌库面板一致)
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      const t = event.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable)) return;
      onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => {
    return () => {
      if (flashTimer.current) window.clearTimeout(flashTimer.current);
    };
  }, []);

  const add = (item: LibraryCanvasItem) => {
    onAddToCanvas?.(item);
    setFlash(item.label);
    if (flashTimer.current) window.clearTimeout(flashTimer.current);
    flashTimer.current = window.setTimeout(() => setFlash(null), 1600);
  };
  const products = cat === "全部" ? DP_PRODUCTS : DP_PRODUCTS.filter((p) => p.category === cat);

  return (
    <aside
      data-canvas-library-panel
      // inset-0 刚好覆盖画布区;z-[36] 高于底部工具栏(z-35)——面板全遮画布时工具栏可点=对不可见
      // 画布的误触面,一并盖掉(创意库/品牌库留边可见画布,维持 z-30 不动);仍低于 Dock(z-40,③再点可关)
      className="absolute inset-0 z-[36] flex flex-col overflow-hidden bg-background"
    >
      <div className="flex h-12 shrink-0 items-center gap-2 border-b border-border px-4">
        <div className="grid size-8 place-items-center rounded-lg border border-border bg-card">
          <LibraryBig className="size-4 text-orange-500" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-semibold">资料库</div>
          <div className="truncate text-[11px] text-muted-foreground">{DP_BRAND.name_cn} · {DP_BRAND.name_en}</div>
        </div>
        {flash && (
          <span className="animate-fadeIn rounded-full bg-orange-500/15 px-2.5 py-1 text-[11px] text-orange-600 dark:text-orange-300">
            已加入画布：{flash}
          </span>
        )}
        <button
          type="button"
          onClick={onClose}
          aria-label="关闭资料库"
          className="grid size-8 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          <X className="size-4" />
        </button>
      </div>

      {/* 4 子-tab(条带居中,不随全宽拉伸) */}
      <div className="shrink-0 border-b border-border px-4 py-2">
        <div className="mx-auto flex w-full max-w-2xl gap-1">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setSection(t.key)}
              className={
                "flex-1 rounded-lg px-1.5 py-1.5 text-xs font-medium transition-colors " +
                (section === t.key
                  ? "bg-orange-500/15 text-orange-600 dark:text-orange-300"
                  : "text-muted-foreground hover:bg-accent")
              }
            >
              <span className="mr-1">{t.icon}</span>
              {t.title}
            </button>
          ))}
        </div>
      </div>

      {/* 内容区:切 tab 带淡入;左缘给悬浮 Dock 让位(Dock 垂直居中,会压住中段) */}
      <div key={section} className="animate-fadeIn moyag-scroll min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:pl-[84px] sm:pr-6">
        <div className="mx-auto w-full max-w-5xl">
          {section === "product" && (
            <>
              <div className="mb-2 flex flex-wrap gap-1.5">
                {["全部", ...DP_CATEGORIES].map((c) => (
                  <button
                    key={c}
                    onClick={() => setCat(c)}
                    className={
                      "rounded-full border px-2.5 py-0.5 text-[11px] transition-colors " +
                      (cat === c
                        ? "border-orange-400/60 bg-orange-500/15 text-orange-600 dark:text-orange-300"
                        : "border-border text-muted-foreground hover:text-foreground")
                    }
                  >
                    {c}
                  </button>
                ))}
              </div>
              <p className="mb-3 text-[11px] text-muted-foreground">点「+ 画布」把产品图加入画布</p>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {products.map((p) => (
                  <ProductCard key={p.id} p={p} onAdd={add} />
                ))}
              </div>
            </>
          )}

          {section === "brand" && (
            <div className="grid gap-4 lg:grid-cols-2">
              <div className="space-y-3">
                <div className="group relative overflow-hidden rounded-2xl border border-border bg-card">
                  <img src={DP_BRAND.hero} alt={DP_BRAND.name_cn} className="h-52 w-full object-cover" draggable={false} />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-3">
                    <div className="text-sm font-bold text-white">{DP_BRAND.name_cn} · {DP_BRAND.name_en}</div>
                    <div className="text-[11px] text-gray-200">{DP_BRAND.slogan}</div>
                  </div>
                  <AddBtn onClick={() => add({ id: "brand-hero", type: "image", label: DP_BRAND.name_cn, url: DP_BRAND.hero })} />
                </div>
                <Field label="品牌理念">{DP_BRAND.philosophy}</Field>
              </div>
              <div className="space-y-3">
                <div>
                  <div className="mb-1 text-[11px] text-muted-foreground">品牌色板</div>
                  <div className="flex gap-1.5">
                    {DP_BRAND.palette.map((c) => (
                      <span key={c} title={c} className="h-7 w-7 rounded-lg border border-border" style={{ background: c }} />
                    ))}
                  </div>
                </div>
                <Chips label="关键词" items={DP_BRAND.keywords} />
                <Chips label="产品系列" items={DP_BRAND.series} />
                <Chips label="资质认证" items={DP_BRAND.certs} />
                {onOpenBrandLibrary && (
                  <button
                    onClick={onOpenBrandLibrary}
                    className="w-full rounded-xl border border-border bg-card py-2 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                  >
                    管理完整品牌套件 →
                  </button>
                )}
              </div>
            </div>
          )}

          {section === "company" && (
            <div className="space-y-3">
              <div className="rounded-2xl border border-border bg-card p-3">
                <div className="text-sm font-bold">{DP_COMPANY.name}</div>
                <div className="mb-2 text-[11px] text-muted-foreground">{DP_COMPANY.name_en}</div>
                <p className="text-xs leading-5 text-muted-foreground">{DP_COMPANY.intro}</p>
                <p className="mt-2 text-xs leading-5 text-muted-foreground/80">{DP_COMPANY.market}</p>
              </div>
              <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
                {DP_COMPANY.highlights.map((h) => (
                  <div key={h.title} className="rounded-xl border border-border glass-card-flat p-2.5">
                    <div className="text-lg">{h.icon}</div>
                    <div className="mt-1 text-xs font-semibold">{h.title}</div>
                    <div className="mt-0.5 text-[11px] leading-4 text-muted-foreground">{h.desc}</div>
                  </div>
                ))}
              </div>
              <div className="mb-1 text-[11px] text-muted-foreground">企业实拍(点「+ 画布」加入)</div>
              <div className="grid grid-cols-2 gap-3">
                {DP_COMPANY.gallery.map((g) => (
                  <div key={g.id} className="group relative overflow-hidden rounded-xl border border-border glass-card-flat">
                    <img src={g.image} alt={g.label} className="h-40 w-full object-cover" draggable={false} />
                    <div className="absolute inset-x-0 bottom-0 bg-black/60 px-2 py-1 text-[10px] text-gray-100">{g.label}</div>
                    <AddBtn onClick={() => add({ id: g.id, type: "image", label: g.label, url: g.image })} />
                  </div>
                ))}
              </div>
            </div>
          )}

          {section === "sales" && (
            <div className="grid gap-4 lg:grid-cols-3">
              <Block title="销售流程">
                {DP_SALES_SOP.process.map((s) => (
                  <div key={s.step} className="rounded-lg border border-border glass-card-flat p-2">
                    <div className="text-xs font-semibold text-orange-600 dark:text-orange-300">{s.step}</div>
                    <div className="text-[11px] leading-4 text-muted-foreground">{s.desc}</div>
                  </div>
                ))}
              </Block>
              <Block title="话术模板">
                {DP_SALES_SOP.scripts.map((s) => (
                  <div key={s.title} className="rounded-lg border border-border glass-card-flat p-2">
                    <div className="text-xs font-semibold">{s.title}</div>
                    <div className="text-[11px] leading-4 text-muted-foreground">{s.text}</div>
                  </div>
                ))}
              </Block>
              <Block title="常见异议">
                {DP_SALES_SOP.objections.map((o) => (
                  <div key={o.q} className="rounded-lg border border-border glass-card-flat p-2">
                    <div className="text-xs font-semibold text-rose-600 dark:text-rose-300">Q：{o.q}</div>
                    <div className="text-[11px] leading-4 text-muted-foreground">A：{o.a}</div>
                  </div>
                ))}
              </Block>
            </div>
          )}
        </div>
      </div>

      <div className="shrink-0 border-t border-border px-4 py-2 text-right">
        <span className="text-[11px] text-muted-foreground/70">资料库 · 以 DreamPark 2026 目录为范例</span>
      </div>
    </aside>
  );
}

function ProductCard({ p, onAdd }: { p: DPProduct; onAdd: (i: LibraryCanvasItem) => void }) {
  const item: LibraryCanvasItem = { id: p.id, type: "image", label: p.name_cn, url: p.image };
  return (
    <div className="group relative flex gap-3 rounded-2xl border border-border bg-card p-2.5 transition-colors hover:border-orange-400/50">
      <img src={p.image} alt={p.name_cn} className="h-20 w-20 shrink-0 rounded-xl bg-white object-cover" draggable={false} />
      <div className="min-w-0 flex-1">
        <div className="truncate text-xs font-semibold">{p.name_cn}</div>
        <div className="truncate text-[10px] text-muted-foreground">{p.name_en}</div>
        <div className="mt-1 flex flex-wrap gap-1 text-[10px] text-muted-foreground">
          <span className="rounded bg-muted px-1.5 py-0.5">{p.model}</span>
          <span className="rounded bg-muted px-1.5 py-0.5">{p.temp}</span>
        </div>
        <div className="mt-1 line-clamp-2 text-[10px] leading-4 text-muted-foreground/80">{p.features.slice(0, 2).join(" · ")}</div>
      </div>
      <AddBtn onClick={() => onAdd(item)} />
    </div>
  );
}

function AddBtn({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      title="加入画布"
      className="absolute right-2 top-2 rounded-lg border border-orange-400/50 bg-orange-500/15 px-1.5 py-0.5 text-[10px] text-orange-600 opacity-0 transition-opacity group-hover:opacity-100 dark:text-orange-300"
    >
      + 画布
    </button>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="rounded-xl border border-border bg-card p-2.5">
      <div className="mb-0.5 text-[11px] text-muted-foreground">{label}</div>
      <div className="text-xs">{children}</div>
    </div>
  );
}

function Chips({ label, items }: { label: string; items: string[] }) {
  return (
    <div>
      <div className="mb-1 text-[11px] text-muted-foreground">{label}</div>
      <div className="flex flex-wrap gap-1.5">
        {items.map((i) => (
          <span key={i} className="rounded-full border border-border px-2 py-0.5 text-[11px] text-muted-foreground">
            {i}
          </span>
        ))}
      </div>
    </div>
  );
}

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <div className="mb-1.5 text-xs font-semibold tracking-wide">{title}</div>
      <div className="space-y-1.5">{children}</div>
    </div>
  );
}
