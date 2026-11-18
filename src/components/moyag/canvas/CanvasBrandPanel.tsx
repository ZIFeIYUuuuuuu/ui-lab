"use client";

/**
 * 品牌库大面板(Dock ③ → 品牌库) —— 画布内浮层,尺寸/定位/层级对齐创意库面板 CanvasCreativePanel。
 * 与"跳转到资料库 hub 品牌库页"(旧交互)不同:本面板在无限画布里就地展开,把品牌套件里的资产
 * 直接「加入画布」——
 *   Logo / 图像 → 图片节点;颜色 → 可编辑填充矩形(色卡);字体 / 设计指南 → 文字便签;
 *   VI 手册(PDF/PPT)→ 打开/下载(无法直接放画布)。
 * 完整品牌套件的上传与编辑仍在资料库 hub 的品牌库页(底部「管理完整品牌套件 →」onManage 直达)。
 *
 * 落布统一走 onAddToCanvas(LibraryCanvasItem) —— 复用 CanvasView 已有的 addLibraryItemForPanel
 * → CanvasFlow.addLibraryItem 通道,连续加入会自动级联错位,不叠在一起。
 */

import { useEffect, useRef, useState } from "react";
import {
  BookOpen,
  Download,
  ImagePlus,
  Loader2,
  Palette,
  Plus,
  ShieldCheck,
  Sparkles,
  Type as TypeIcon,
  X,
} from "@/components/moyag/icons";
import { authFetch } from "@/store/auth";
import type { LibraryCanvasItem } from "@/lib/canvas/library";

interface BrandLite {
  id: string;
  name: string;
  logo: string | null;
  colorPalette: string;
  fontStyle: string | null;
  designGuide: string | null;
  productImages: string;
  viManualUrl: string | null;
  viManualName: string | null;
}

interface CanvasBrandPanelProps {
  onClose: () => void;
  /** 把品牌资产落到画布(image/color/text 三态,见 buildLibraryElement)。 */
  onAddToCanvas: (item: LibraryCanvasItem) => void;
  /** 跳到资料库 hub 的品牌库页,做完整套件的上传/编辑。 */
  onManage: () => void;
  /** 本项目当前实际生效的品牌 id(服务端按 绑定 > 默认 > 唯一 解析);null=没有。 */
  appliedBrandId?: string | null;
  /** 把本项目绑定到某个品牌(null=解绑,回到「跟随默认」)。绑定后 AI 出图与文案按它来。
      返回 true=服务端确实写进去了。本面板不消费它(只是关掉 loading),输入框那颗 chip 要靠它决定收不收 brandOff。 */
  onBindBrand?: (brandId: string | null) => Promise<boolean>;
}

/** JSON 字段安全解析成字符串数组(坏值返回空数组,不抛)。 */
function safeArr(json: string | null | undefined): string[] {
  if (!json) return [];
  try {
    const v = JSON.parse(json);
    // 过滤空串:空色值/空图 URL 既不渲染成坏卡,也不会作为空资产被加入画布
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string" && x.trim().length > 0) : [];
  } catch {
    return [];
  }
}

export function CanvasBrandPanel({ onClose, onAddToCanvas, onManage, appliedBrandId, onBindBrand }: CanvasBrandPanelProps) {
  const [binding, setBinding] = useState(false);
  const [brands, setBrands] = useState<BrandLite[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [flash, setFlash] = useState<string | null>(null);
  const flashTimer = useRef<number | null>(null);

  // 挂载/卸载广播(与创意库面板同构;暂无 Dock 常亮消费,留作后续),并拉品牌数据
  useEffect(() => {
    window.dispatchEvent(new CustomEvent("moyag:brand-panel-state", { detail: { open: true } }));
    return () => {
      window.dispatchEvent(new CustomEvent("moyag:brand-panel-state", { detail: { open: false } }));
    };
  }, []);

  useEffect(() => {
    let alive = true;
    // authFetch 带身份:登录后可见本人+本租户+池品牌(匿名只见池,演示不变),与品牌库页一致
    authFetch("/api/brands")
      .then(async (r) => {
        if (!alive) return;
        if (!r.ok) throw new Error("加载失败");
        const list = ((await r.json()).brands || []) as BrandLite[];
        setBrands(list);
        setSelectedId((cur) => cur ?? list[0]?.id ?? null);
      })
      .catch(() => {
        if (alive) {
          setError("品牌库加载失败,关闭后重试");
          setBrands([]);
        }
      });
    return () => {
      alive = false;
    };
  }, []);

  // Esc 关闭(焦点在可输入元素时不响应,与创意库面板一致);清理挂载态定时器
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
    onAddToCanvas(item);
    setFlash(item.label);
    if (flashTimer.current) window.clearTimeout(flashTimer.current);
    flashTimer.current = window.setTimeout(() => setFlash(null), 2600);
  };

  const selected = brands?.find((b) => b.id === selectedId) ?? null;

  return (
    <div
      data-canvas-brand-panel
      // z-30:低于 Dock(z-40)与底部工具栏(z-35),高于画布节点;左缘 84px 给悬浮 Dock 让位(同创意库面板)
      className="absolute inset-y-4 left-[84px] right-4 z-30 flex flex-col overflow-hidden rounded-xl border border-border bg-card shadow-xl"
    >
      <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
        <div className="flex items-center gap-2">
          <div className="text-sm font-semibold text-foreground">品牌库</div>
          {brands && <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">{brands.length}</span>}
        </div>
        <button type="button" aria-label="关闭品牌库" onClick={onClose} className="rounded-md p-1 transition-colors hover:bg-accent">
          <X className="size-4 text-muted-foreground" />
        </button>
      </div>

      {flash && (
        <div className="border-b border-border bg-accent/60 px-4 py-1.5 text-[11px] text-foreground">
          ✅ 已把「{flash}」加入画布,关闭本面板即可看到
        </div>
      )}

      {brands === null ? (
        <div className="flex flex-1 items-center gap-2 p-6 text-xs text-muted-foreground">
          <Loader2 className="size-4 animate-spin" /> 加载品牌库…
        </div>
      ) : error ? (
        <div className="flex flex-1 items-center justify-center p-6 text-xs text-destructive">{error}</div>
      ) : brands.length === 0 ? (
        <EmptyBrands onManage={onManage} />
      ) : (
        <div className="flex min-h-0 flex-1">
          {/* 左:品牌列表 */}
          <aside className="flex w-44 shrink-0 flex-col border-r border-border md:w-52">
            <div className="moyag-scroll flex-1 overflow-y-auto p-2">
              {brands.map((b) => {
                const first = safeArr(b.colorPalette)[0] || "#6366f1";
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setSelectedId(b.id)}
                    className={`flex w-full items-center gap-2 rounded-lg p-2 text-left transition-colors hover:bg-accent/60 ${
                      selectedId === b.id ? "bg-accent" : ""
                    }`}
                  >
                    <span
                      className="grid size-8 shrink-0 place-items-center rounded-lg text-xs font-bold text-white"
                      style={{ background: first }}
                    >
                      {b.name.slice(0, 1)}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-sm font-medium">{b.name}</span>
                    {/* 本项目正在用哪个:让「当前生效」在列表里一眼可见,不用点进去猜 */}
                    {appliedBrandId === b.id && (
                      <span className="shrink-0 rounded-full bg-[#C94E58]/15 px-1.5 py-0.5 text-[10px] text-[#E87D70]">在用</span>
                    )}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={onManage}
              className="shrink-0 border-t border-border px-3 py-2 text-left text-[11px] text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              管理完整品牌套件 →
            </button>
          </aside>

          {/* 右:选中品牌的套件 */}
          <div className="moyag-scroll min-h-0 flex-1 overflow-y-auto p-4">
            {selected && onBindBrand && (
              // 绑定按钮放在套件上方:用户看完色板/字体再决定用不用它,比在列表里盲选合理。
              // 「跟随默认」= 解绑,不是关闭品牌——关闭是对话框旁那个开关,两件事分开。
              <div className="mb-3 flex items-center justify-between gap-2 rounded-lg border border-border bg-muted/40 px-3 py-2">
                <p className="min-w-0 text-[11px] text-muted-foreground">
                  {appliedBrandId === selected.id
                    ? "本项目正在用这个品牌:AI 出图与文案都按它的色板与调性来"
                    : "把本项目绑定到这个品牌后,AI 出图与文案会按它来"}
                </p>
                <button
                  type="button"
                  disabled={binding}
                  onClick={async () => {
                    setBinding(true);
                    try {
                      await onBindBrand(appliedBrandId === selected.id ? null : selected.id);
                    } finally {
                      setBinding(false);
                    }
                  }}
                  className="shrink-0 rounded-md border border-border px-2.5 py-1 text-[11px] font-medium transition-colors hover:bg-accent disabled:opacity-50"
                >
                  {binding ? "处理中…" : appliedBrandId === selected.id ? "改回跟随默认" : "用这个品牌"}
                </button>
              </div>
            )}
            {selected && <BrandKit key={selected.id} brand={selected} onAdd={add} onManage={onManage} />}
          </div>
        </div>
      )}
    </div>
  );
}

function BrandKit({ brand, onAdd, onManage }: { brand: BrandLite; onAdd: (item: LibraryCanvasItem) => void; onManage: () => void }) {
  const colors = safeArr(brand.colorPalette);
  const images = safeArr(brand.productImages);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-bold">{brand.name}</h2>
        <p className="text-[11px] text-muted-foreground">点各项「加入画布」,把品牌资产直接放进无限画布</p>
      </div>

      <SectionTitle icon={Palette} text="品牌套件" />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {/* Logo */}
        <KitCard icon={Sparkles} label="Logo" hint="品牌标识">
          {brand.logo ? (
            <div className="space-y-2">
              <img src={brand.logo} alt="Logo" className="h-16 w-full rounded-md bg-muted/30 object-contain" />
              <AddButton onClick={() => onAdd({ id: `${brand.id}-logo`, type: "image", label: `${brand.name} Logo`, url: brand.logo! })} />
            </div>
          ) : (
            <Empty text="未上传 Logo" />
          )}
        </KitCard>

        {/* 颜色 */}
        <KitCard icon={Palette} label="颜色" hint="点色块加入画布">
          {colors.length ? (
            <div className="flex flex-wrap gap-1.5">
              {colors.map((c, i) => (
                <button
                  key={`${c}-${i}`}
                  type="button"
                  title={`加入色卡 ${c}`}
                  onClick={() => onAdd({ id: `${brand.id}-color-${i}`, type: "color", label: c, color: c })}
                  className="group relative size-8 rounded-md border border-border transition-transform hover:scale-110"
                  style={{ background: c }}
                >
                  <Plus className="absolute inset-0 m-auto size-3.5 text-white opacity-0 drop-shadow transition-opacity group-hover:opacity-100" />
                </button>
              ))}
            </div>
          ) : (
            <Empty text="未设置标准色" />
          )}
        </KitCard>

        {/* 字体 */}
        <KitCard icon={TypeIcon} label="字体" hint="品牌字体规范">
          {brand.fontStyle ? (
            <div className="space-y-2">
              <p className="line-clamp-2 text-sm">{brand.fontStyle}</p>
              <AddButton label="加入便签" onClick={() => onAdd({ id: `${brand.id}-font`, type: "text", label: "字体规范", text: `字体规范\n${brand.fontStyle}` })} />
            </div>
          ) : (
            <Empty text="未设置字体" />
          )}
        </KitCard>

        {/* 设计指南 */}
        <KitCard icon={BookOpen} label="设计指南" hint="版式与使用规范">
          {brand.designGuide ? (
            <div className="space-y-2">
              <p className="line-clamp-3 whitespace-pre-wrap text-xs text-muted-foreground">{brand.designGuide}</p>
              <AddButton label="加入便签" onClick={() => onAdd({ id: `${brand.id}-guide`, type: "text", label: "设计指南", text: `设计指南\n${brand.designGuide}` })} />
            </div>
          ) : (
            <Empty text="未编写指南" />
          )}
        </KitCard>

        {/* VI 手册 —— 文档,只能打开/下载,不能直接放画布 */}
        <KitCard icon={ShieldCheck} label="品牌手册" hint="品牌完整规范">
          {brand.viManualUrl ? (
            <a
              href={brand.viManualUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-sm text-[#E87D70] hover:underline"
            >
              <Download className="size-3.5" />
              <span className="truncate">{brand.viManualName || "查看手册"}</span>
            </a>
          ) : (
            <Empty text="未上传 品牌手册" />
          )}
        </KitCard>
      </div>

      {/* 图像 —— 单独一栏,每张单独加入 */}
      <SectionTitle icon={ImagePlus} text={`图像 · 产品与视觉素材${images.length ? ` (${images.length})` : ""}`} />
      {images.length ? (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-5">
          {images.map((url, i) => (
            <button
              key={`${url}-${i}`}
              type="button"
              title="加入画布"
              onClick={() => onAdd({ id: `${brand.id}-img-${i}`, type: "image", label: `${brand.name} 图像 ${i + 1}`, url })}
              className="group relative aspect-square overflow-hidden rounded-lg border border-border bg-card"
            >
              <img src={url} alt={`图像 ${i + 1}`} className="size-full object-cover" />
              <span className="absolute inset-0 grid place-items-center bg-black/0 transition-colors group-hover:bg-black/40">
                <span className="flex items-center gap-1 rounded-md bg-white/90 px-1.5 py-0.5 text-[10px] font-medium text-black opacity-0 transition-opacity group-hover:opacity-100">
                  <Plus className="size-3" /> 画布
                </span>
              </span>
            </button>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-border p-4 text-center text-[11px] text-muted-foreground">
          还没有图像。<button type="button" onClick={onManage} className="text-[#E87D70] hover:underline">去品牌套件上传 →</button>
        </div>
      )}
    </div>
  );
}

function SectionTitle({ icon: Icon, text }: { icon: React.ComponentType<{ className?: string }>; text: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <h3 className="text-sm font-semibold">{text}</h3>
    </div>
  );
}

function KitCard({ icon: Icon, label, hint, children }: { icon: React.ComponentType<{ className?: string }>; label: string; hint: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-border bg-background/60 p-3">
      <div className="mb-2.5 flex items-center gap-2">
        <div className="min-w-0">
          <div className="text-sm font-semibold leading-tight">{label}</div>
          <div className="truncate text-[11px] leading-tight text-muted-foreground">{hint}</div>
        </div>
      </div>
      <div className="min-h-16">{children}</div>
    </div>
  );
}

function AddButton({ label = "加入画布", onClick }: { label?: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1 rounded-lg border border-border bg-card px-2 py-1 text-[11px] font-medium text-foreground transition-colors hover:bg-accent"
    >
      <Plus className="size-3" /> {label}
    </button>
  );
}

function Empty({ text }: { text: string }) {
  return <span className="text-[11px] text-muted-foreground/80">{text}</span>;
}

function EmptyBrands({ onManage }: { onManage: () => void }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
      <div>
        <div className="text-sm font-semibold">还没有品牌套件</div>
        <p className="mt-1 max-w-xs text-[11px] text-muted-foreground">在品牌库里建立品牌记忆并上传 Logo、色彩、图像与品牌手册,即可在画布里随时调用</p>
      </div>
      <button
        type="button"
        onClick={onManage}
        className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground transition hover:brightness-110"
      >
        <Plus className="size-3.5" /> 去创建品牌
      </button>
    </div>
  );
}
