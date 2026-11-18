"use client";

/**
 * 产品库大面板(Dock ③ → 产品库) —— 画布内浮层,尺寸/定位/层级对齐 CanvasBrandPanel。
 * 两者同宗:品牌管调性,产品管主体。
 *
 * 这里把产品档里的东西直接「加入画布」——
 *   官方实拍图 → 图片节点;型号规格表 → 文字便签;产品特点 → 文字便签。
 * 另有「绑定到本项目」:绑上之后 AI 出图与写文案拿到的是**用户已核对过的**真实规格,
 * 不再从像素里猜数字。
 *
 * ⚠️只列已确认产品。草稿(draftFrom != null)不进画布 —— 未经核对的规格一旦被取用,
 *    错的数字会一路写进成图与文案。隔离靠接口那条 `draftFrom: null` 的查询条件
 *    (见 /api/products),本文件**不做也不该做**这层过滤:靠 UI 过滤的闸迟早漏一个消费方。
 *
 * 落布统一走 onAddToCanvas(LibraryCanvasItem),复用 CanvasView 既有的
 * addLibraryItemForPanel → CanvasFlow.addLibraryItem 通道,连续加入会自动级联错位。
 */

import { useEffect, useState } from "react";
import { Box, Camera, Loader2, Package, Plus, Search, Table2, X } from "@/components/moyag/icons";
import { authFetch } from "@/store/auth";
import type { LibraryCanvasItem } from "@/lib/canvas/library";
// 复用同一个 VariantDraft,不在这里另抄一份同形状的接口:同形状两个名字迟早漂移。
// extract.ts 是纯模块(无 IO、无 node 内置依赖),客户端组件可以安全 import 它的类型。
import type { VariantDraft } from "@/lib/catalog/extract";

interface ProductLite {
  id: string;
  name: string;
  category: string | null;
  coreFeatures: string | null;
  variants: string | null;
  photos: string | null;
}

interface CanvasProductPanelProps {
  onClose: () => void;
  /** 把产品资料落到画布(image/text 两态,见 buildLibraryElement)。 */
  onAddToCanvas: (item: LibraryCanvasItem) => void;
  /** 跳到资料库 hub 的产品库页,做确认/编辑。 */
  onManage: () => void;
  /** 本项目当前绑定的产品 id;null=没绑。 */
  boundProductId?: string | null;
  /** 绑定/解绑(null=解绑)。绑定后 AI 出图与文案按它的真实规格来。 */
  onBindProduct?: (productId: string | null) => Promise<void>;
}

function safeArr<T>(json: string | null | undefined): T[] {
  if (!json) return [];
  try {
    const v = JSON.parse(json);
    return Array.isArray(v) ? (v as T[]) : [];
  } catch {
    return [];
  }
}

/** 型号表 → 便签正文。用空格对齐而不是 markdown 表格:便签是纯文本节点,渲染不了表格。 */
function variantsToText(name: string, rows: VariantDraft[]): string {
  const lines = rows.map((v) =>
    [v.model, v.dimension, v.volume && `${v.volume}L`, v.power && `${v.power}W`, v.temperature]
      .filter(Boolean)
      .join("  "),
  );
  return [`${name} · 型号规格`, ...lines].join("\n");
}

export function CanvasProductPanel({
  onClose,
  onAddToCanvas,
  onManage,
  boundProductId,
  onBindProduct,
}: CanvasProductPanelProps) {
  const [items, setItems] = useState<ProductLite[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [flash, setFlash] = useState<string | null>(null);
  const [binding, setBinding] = useState(false);
  const [query, setQuery] = useState("");

  // Dock ③ 的常亮态靠这条广播(面板可被 X/Esc 关掉,Dock 自己记不准),与品牌面板同款
  useEffect(() => {
    window.dispatchEvent(new CustomEvent("moyag:product-panel-state", { detail: { open: true } }));
    return () => {
      window.dispatchEvent(new CustomEvent("moyag:product-panel-state", { detail: { open: false } }));
    };
  }, []);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        // 不传 draft 参数 = 走默认分支,接口只返回 draftFrom:null 的行(草稿进不来)
        const r = await authFetch("/api/products");
        const d = (await r.json().catch(() => ({}))) as { products?: ProductLite[] };
        if (!alive) return;
        const list = r.ok ? d.products || [] : [];
        setItems(list);
        setSelectedId((cur) => cur ?? list[0]?.id ?? null);
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  // Esc 关闭(焦点在可输入元素时不响应,与创意库/品牌库面板一致)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && /^(INPUT|TEXTAREA)$/.test(t.tagName)) return;
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  // 搜产品名。目录里重名很常见(两条「厨房柜系列」只差系列名),所以把 category 一起纳进匹配,
  // 否则搜出来的两条长得一模一样、还是得挨个点。
  const q = query.trim().toLowerCase();
  const filtered = q ? items.filter((p) => `${p.name} ${p.category ?? ""}`.toLowerCase().includes(q)) : items;

  // 详情跟着「此刻列表里看得见的东西」走:搜索把选中项筛掉时直接落到第一条命中,
  // 不要让右边停在一个左边已经找不到的产品上——那看起来像点错了。
  // 纯派生、不进 state:清空搜索后 selectedId 还在,原来选的那条自己就回来了。
  const selected = filtered.find((p) => p.id === selectedId) ?? filtered[0] ?? null;
  const variants = safeArr<VariantDraft>(selected?.variants);
  const photos = safeArr<string>(selected?.photos);
  const features = safeArr<string>(selected?.coreFeatures);

  const onAdd = (item: LibraryCanvasItem) => {
    onAddToCanvas(item);
    setFlash(item.label);
    window.setTimeout(() => setFlash(null), 2200);
  };

  return (
    <div className="absolute inset-y-4 left-[84px] right-4 z-30 flex flex-col overflow-hidden rounded-xl border border-border bg-card shadow-xl">
      <div className="flex items-center gap-3 border-b border-border px-4 py-2.5">
        <div className="flex min-w-0 flex-1 items-center gap-2">
                    <div className="shrink-0 text-sm font-semibold text-foreground">产品库</div>
          <span className="truncate text-[11px] text-muted-foreground">
            点各项「加入画布」，把产品资料直接放进无限画布
          </span>
        </div>

        {/* 产品多到一屏放不下时,翻列表不如直接打名字。空库不显示——没得搜。
            Esc:有搜索词就先清词,没词才关面板。全局那个 Esc 处理器见到 INPUT 一律 return,
            所以关面板这一下必须自己调 onClose,否则焦点在框里时 Esc 变成死键。 */}
        {items.length > 0 && (
          <div className="relative w-56 shrink-0">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key !== "Escape") return;
                if (query) setQuery("");
                else onClose();
              }}
              placeholder="搜索产品名…"
              aria-label="搜索产品"
              className="h-7 w-full rounded-md border border-border bg-background pl-8 pr-7 text-xs text-foreground outline-none focus:border-foreground/40"
            />
            {query && (
              <button
                type="button"
                aria-label="清除搜索"
                onClick={() => setQuery("")}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                <X className="size-3" />
              </button>
            )}
          </div>
        )}

        <button
          type="button"
          aria-label="关闭产品库"
          onClick={onClose}
          className="shrink-0 rounded-md p-1 transition-colors hover:bg-accent"
        >
          <X className="size-4" />
        </button>
      </div>

      {flash && (
        <div className="border-b border-border bg-[#C94E58]/10 px-4 py-1.5 text-[12px] text-[#E87D70]">
          ✅ 已把「{flash}」加入画布，关闭本面板即可看到
        </div>
      )}

      {loading ? (
        <div className="flex flex-1 items-center gap-2 p-4 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" /> 加载中…
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 p-8 text-center text-sm text-muted-foreground">
          <div>还没有已确认的产品。</div>
          <div className="text-[12px]">
            到品牌库传一份产品目录 PDF，解析完在产品库对着原页确认一下，这里就有了。
          </div>
          <button
            type="button"
            onClick={onManage}
            className="mt-1 text-[12px] text-[#E87D70] underline underline-offset-2"
          >
            去产品库 →
          </button>
        </div>
      ) : (
        // 两列各滚各的:左边是选择器、右边是详情,本来就是两个独立的阅读面。
        // 从前共用一条外层滚动条,产品一多就得把详情整个拖出视野才够得着下面的产品。
        <div className="flex min-h-0 flex-1 gap-4 overflow-hidden p-4">
          {/* 左:产品列表(自带上下滚动条) */}
          {/* 用 space-y 而不是 flex-col:滚动容器里的 flex 子项会被压扁到 min-content,块级子项不会。
              234 = 卡片原本的 220 + 滚动条 8 + pr 6,加条不挤窄卡片。 */}
          <div className="moyag-scroll min-h-0 w-[234px] shrink-0 space-y-1.5 overflow-y-auto pr-1.5">
            {filtered.length === 0 ? (
              <div className="rounded-lg border border-dashed border-border p-4 text-center text-[12px] text-muted-foreground">
                没有名字含「{query.trim()}」的产品
              </div>
            ) : (
              filtered.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedId(p.id)}
                  className={`flex w-full items-center gap-2 rounded-lg border p-2.5 text-left transition-colors ${
                    p.id === selected?.id ? "border-[#C94E58]/50 bg-[#C94E58]/10" : "border-border hover:bg-accent"
                  }`}
                >
                  <Box className="size-4 shrink-0 text-muted-foreground" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[13px] font-medium" title={p.name}>
                      {p.name}
                    </div>
                    {p.category && <div className="truncate text-[11px] text-muted-foreground">{p.category}</div>}
                  </div>
                </button>
              ))
            )}
          </div>

          {/* 右:该产品的可落布资产 */}
          {selected && (
            <div className="moyag-scroll min-h-0 min-w-0 flex-1 space-y-3 overflow-y-auto pr-1">
              {onBindProduct && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border p-3">
                  <div className="min-w-0 flex-1 text-[12px] text-muted-foreground">
                    绑定后，AI 出图与写文案会用这个产品<b className="text-foreground">你已核对过的</b>真实规格，
                    不再自己猜数字。
                  </div>
                  <button
                    type="button"
                    disabled={binding}
                    onClick={async () => {
                      setBinding(true);
                      try {
                        await onBindProduct(boundProductId === selected.id ? null : selected.id);
                      } finally {
                        setBinding(false);
                      }
                    }}
                    className={`shrink-0 rounded-md px-3 py-1.5 text-[12px] transition disabled:opacity-50 ${
                      boundProductId === selected.id
                        ? "border border-border text-muted-foreground hover:bg-accent"
                        : "bg-primary text-primary-foreground hover:brightness-110"
                    }`}
                  >
                    {binding ? "处理中…" : boundProductId === selected.id ? "解除绑定" : "绑定到本项目"}
                  </button>
                </div>
              )}

              {photos.length > 0 && (
                <div className="rounded-lg border border-border p-3">
                  <div className="mb-2 flex items-center gap-1.5 text-[12px] font-medium">
                    <Camera className="size-3.5" /> 官方实拍图（{photos.length}）
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {photos.map((url, i) => (
                      <button
                        key={url}
                        type="button"
                        title="加入画布"
                        onClick={() =>
                          onAdd({
                            id: `${selected.id}-photo-${i}`,
                            type: "image",
                            label: `${selected.name} 实拍 ${i + 1}`,
                            url,
                          })
                        }
                        className="group relative size-20 overflow-hidden rounded-md border border-border"
                      >
                        <img src={url} alt="" className="size-full object-cover" />
                        <span className="absolute inset-0 grid place-items-center bg-black/0 transition-colors group-hover:bg-black/40">
                          <Plus className="size-4 text-white opacity-0 drop-shadow transition-opacity group-hover:opacity-100" />
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {variants.length > 0 && (
                <div className="rounded-lg border border-border p-3">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-[12px] font-medium">
                      <Table2 className="size-3.5" /> 型号规格（{variants.length}）
                    </div>
                    <AddButton
                      label="加入便签"
                      onClick={() =>
                        onAdd({
                          id: `${selected.id}-specs`,
                          type: "text",
                          label: "型号规格",
                          text: variantsToText(selected.name, variants),
                        })
                      }
                    />
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-[11px]">
                      <tbody>
                        {variants.map((v) => (
                          <tr key={v.model} className="border-t border-border/50">
                            <td className="py-1 pr-3 font-medium">{v.model}</td>
                            <td className="pr-3">{v.dimension}</td>
                            <td className="pr-3">{v.volume}</td>
                            <td className="pr-3">{v.power}</td>
                            <td>{v.temperature}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {features.length > 0 && (
                <div className="rounded-lg border border-border p-3">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <div className="text-[12px] font-medium">产品特点（{features.length}）</div>
                    <AddButton
                      label="加入便签"
                      onClick={() =>
                        onAdd({
                          id: `${selected.id}-features`,
                          type: "text",
                          label: "产品特点",
                          text: `${selected.name} · 产品特点\n${features.map((f, i) => `${i + 1}. ${f}`).join("\n")}`,
                        })
                      }
                    />
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {features.map((f, i) => (
                      <span key={`${f}-${i}`} className="rounded bg-accent px-1.5 py-0.5 text-[11px]">
                        {f}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {photos.length === 0 && variants.length === 0 && features.length === 0 && (
                <div className="rounded-lg border border-dashed border-border py-8 text-center text-[12px] text-muted-foreground">
                  这个产品档里还没有可以直接放进画布的资料。
                </div>
              )}
            </div>
          )}
        </div>
      )}

      <div className="border-t border-border px-4 py-2">
        <button type="button" onClick={onManage} className="text-[12px] text-[#E87D70] underline underline-offset-2">
          管理产品档 / 确认新解析的产品 →
        </button>
      </div>
    </div>
  );
}

function AddButton({ label = "加入画布", onClick }: { label?: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="shrink-0 rounded-md border border-border px-2 py-1 text-[11px] text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
    >
      {label}
    </button>
  );
}
