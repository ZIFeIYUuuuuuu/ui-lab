"use client";

/**
 * 创意库大面板(Dock ②) —— 三 tab:创意脚本 | 灵感库 | 场景规范(2026-07-15 用户定版:一个近画布大面板)。
 * 2026-07-19 起这里是灵感库的唯一入口(资料库 hub 的灵感库分区已撤,减法定版)。
 * - 尺寸=略小于无限画布(absolute inset-y-4 right-4),左缘让出 84px 给悬浮 Dock(left-4 + 宽约 54px),
 *   按钮列与面板内容并排互不遮挡;无遮罩不锁画布,右侧对话 composer 始终可达;
 * - z-30:低于 Dock(z-40,①③飞出菜单要能盖住本面板)与底部工具栏(z-35),高于画布节点;
 * - 创意脚本 tab:原 CanvasScriptDrawer 内容平移,空间变大改多列网格;
 * - 灵感库 tab:自旧 Python 栈完整迁移(97 条 curated 画廊,/api/inspirations),
 *   详情弹层=可编辑 prompt + 产品名称/品牌描述/目标平台 → 直接应用/带产品信息应用,
 *   两条路都走 onApply → composer 填入可改再发(复用 apply-script 管道,不代发)。
 */

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Images, LayoutGrid, Loader2, ScrollText, Search, X, Zap } from "@/components/moyag/icons";
import * as Icons from "lucide-react";
import { buildScriptPrompt } from "@/lib/canvas/script-prompt";
import { buildInspirationPrompt } from "@/lib/canvas/inspiration-prompt";
import type { CreativeRefMeta } from "@/lib/canvas/creative-ref";
import type { SceneTemplate, PlatformSpec } from "@/lib/platforms";
import { buildScenePlatformPrompt, buildPlatformHint } from "@/lib/platforms";

// ─────────────────────────── 共享类型与小件 ───────────────────────────

interface ScriptTemplate {
  id: string;
  category: string;
  platform: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  inputs: { key: string; label: string; placeholder?: string; type?: string; options?: string[] }[];
  exampleTags: string[];
}

interface InspirationItem {
  id: string;
  category: string;
  subCategory: string;
  previewUrl: string;
  promptTemplate: string;
  aspectRatio: string | null;
}

function ScriptIcon({ name, className, style }: { name: string; className?: string; style?: CSSProperties }) {
  const C = (Icons as unknown as Record<string, Icons.LucideIcon>)[name] || Icons.Sparkles;
  return <C className={className} style={style} />;
}

/** 旧栈分类 key → 中文标签(对齐旧灵感库页) */
const CAT_LABELS: Record<string, string> = {
  poster: "海报",
  app: "APP",
  ip: "IP",
  ops: "运营",
  illustration: "插画",
};

const PLATFORM_OPTIONS = ["小红书", "抖音", "淘宝/天猫", "京东", "拼多多", "亚马逊", "阿里国际站", "Instagram", "TikTok", "Shopify/独立站"];

const FIELD = "w-full rounded-md border border-border bg-background px-1.5 text-foreground outline-none focus:border-foreground/40";
const CHIP = (active: boolean) =>
  `whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] transition-colors ${
    active ? "border-transparent bg-foreground text-background" : "border-border text-muted-foreground hover:text-foreground"
  }`;

/** 应用时随 prompt 一起交给对话的引用卡片元数据(kind/标题/分类/缩略图) */
export type AppliedCreativeRef = Omit<CreativeRefMeta, "displayText">;

interface TabApply {
  (prompt: string, ref: AppliedCreativeRef): void;
}

// ─────────────────────────── 面板容器 ───────────────────────────

interface CanvasCreativePanelProps {
  onClose: () => void;
  /** 把实例化后的 prompt+引用卡片交给画布对话(挂成引用卡,不代发) */
  onApply: (prompt: string, ref: AppliedCreativeRef) => void;
}

export function CanvasCreativePanel({ onClose, onApply }: CanvasCreativePanelProps) {
  const [tab, setTab] = useState<"scripts" | "inspiration" | "scenes">("scripts");
  // 灵感库/场景 tab 首次点开才挂载(省一次眼下用不到的 fetch),之后常挂只藏不卸——
  // 各 tab 都用 hidden 切换而非条件渲染,避免来回切丢已填的脚本字段/详情编辑稿
  const [inspVisited, setInspVisited] = useState(false);
  const [scenesVisited, setScenesVisited] = useState(false);
  const [appliedTitle, setAppliedTitle] = useState<string | null>(null);
  const appliedTimer = useRef<number | null>(null);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      // composer/表单里按 Esc(消@提及等)不应顺带关面板:焦点在可输入元素时不响应
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT" || target.isContentEditable)) return;
      onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  // 定时器清理独立成仅卸载 effect(依赖型 effect 的 cleanup 会在父组件重渲染时误清在途定时器)
  useEffect(() => {
    return () => {
      if (appliedTimer.current) window.clearTimeout(appliedTimer.current);
    };
  }, []);

  // 挂载/卸载广播开关态:Dock ② 据此点亮/熄灭常亮底座(面板可被 X/Esc 关,事件比 prop 穿透省事)
  useEffect(() => {
    window.dispatchEvent(new CustomEvent("moyag:creative-panel-state", { detail: { open: true } }));
    return () => {
      // cleanup 必须返回 void:dispatchEvent 回 boolean,直接箭头短body会挂 tsc EffectCallback
      window.dispatchEvent(new CustomEvent("moyag:creative-panel-state", { detail: { open: false } }));
    };
  }, []);

  const applyWithHint: TabApply = (prompt, ref) => {
    if (!prompt.trim()) return; // 空 prompt 不挂不提示,避免"已引用"假成功(按钮层已 disabled,这里是兜底)
    onApply(prompt, ref);
    setAppliedTitle(ref.title);
    if (appliedTimer.current) window.clearTimeout(appliedTimer.current);
    appliedTimer.current = window.setTimeout(() => setAppliedTitle(null), 2600);
  };

  return (
    <div
      data-canvas-creative-panel
      // z-30:必须低于 Dock(z-40)与底部工具栏(z-35),高于画布节点;左缘 84px 是给 Dock 让的位,别改回 inset-4(会被按钮压住内容)
      className="absolute inset-y-4 left-[84px] right-4 z-30 flex flex-col overflow-hidden rounded-xl border border-border bg-card shadow-xl"
    >
      <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
        <div className="flex items-center gap-3">
          <div className="text-sm font-semibold text-foreground">创意库</div>
          <div className="flex rounded-lg border border-border p-0.5">
            <button
              type="button"
              onClick={() => setTab("scripts")}
              className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[12px] transition-colors ${
                tab === "scripts" ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <ScrollText className="size-3.5" /> 创意脚本
            </button>
            <button
              type="button"
              onClick={() => {
                setTab("inspiration");
                setInspVisited(true);
              }}
              className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[12px] transition-colors ${
                tab === "inspiration" ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Images className="size-3.5" /> 灵感库
            </button>
            <button
              type="button"
              onClick={() => {
                setTab("scenes");
                setScenesVisited(true);
              }}
              className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[12px] transition-colors ${
                tab === "scenes" ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <LayoutGrid className="size-3.5" /> 场景规范
            </button>
          </div>
        </div>
        <button type="button" aria-label="关闭创意库" onClick={onClose} className="rounded-md p-1 transition-colors hover:bg-accent">
          <X className="size-4 text-muted-foreground" />
        </button>
      </div>

      {appliedTitle && (
        <div className="border-b border-border bg-accent/60 px-4 py-1.5 text-[11px] text-foreground">
          ✅ 已把「{appliedTitle}」引用到右侧对话(输入框上方的卡片),可补充需求后发送
        </div>
      )}

      <div className={tab === "scripts" ? "flex min-h-0 flex-1 flex-col" : "hidden"}>
        <ScriptsTab onApply={applyWithHint} />
      </div>
      {inspVisited && (
        <div className={tab === "inspiration" ? "flex min-h-0 flex-1 flex-col" : "hidden"}>
          <InspirationTab onApply={applyWithHint} />
        </div>
      )}
      {scenesVisited && (
        <div className={tab === "scenes" ? "flex min-h-0 flex-1 flex-col" : "hidden"}>
          <ScenesTab onApply={applyWithHint} />
        </div>
      )}
    </div>
  );
}

// ─────────────────────────── 创意脚本 tab(自原抽屉平移) ───────────────────────────

function ScriptsTab({ onApply }: { onApply: TabApply }) {
  const [templates, setTemplates] = useState<ScriptTemplate[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cat, setCat] = useState("全部");
  const [q, setQ] = useState("");
  const [vals, setVals] = useState<Record<string, Record<string, string>>>({});

  useEffect(() => {
    let alive = true;
    fetch("/api/templates")
      .then(async (r) => {
        if (!alive) return;
        if (!r.ok) throw new Error("加载失败");
        setTemplates(((await r.json()).templates || []) as ScriptTemplate[]);
      })
      .catch(() => {
        if (alive) {
          setError("脚本加载失败,请关闭后重试");
          setTemplates([]);
        }
      });
    return () => {
      alive = false;
    };
  }, []);

  const list = templates || [];
  const cats = ["全部", ...Array.from(new Set(list.map((t) => t.category)))];
  const filtered = list.filter((t) => {
    if (cat !== "全部" && t.category !== cat) return false;
    if (q && !(t.title + t.description + t.platform).toLowerCase().includes(q.toLowerCase())) return false;
    return true;
  });

  return (
    <>
      <div className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-2">
        <div className="relative w-56">
          <Search className="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="搜索脚本…" className={`${FIELD} h-8 pl-8 text-xs`} />
        </div>
        <div className="moyag-scroll flex flex-1 gap-1.5 overflow-x-auto">
          {cats.map((c) => (
            <button key={c} type="button" onClick={() => setCat(c)} className={CHIP(cat === c)}>
              {c}
            </button>
          ))}
        </div>
      </div>
      {error && <div className="border-b border-border px-4 py-1.5 text-[11px] text-destructive">{error}</div>}
      <div className="moyag-scroll flex-1 overflow-y-auto p-4">
        {templates === null ? (
          <div className="flex items-center gap-2 py-8 text-xs text-muted-foreground">
            <Loader2 className="size-4 animate-spin" /> 加载脚本…
          </div>
        ) : filtered.length === 0 ? (
          error ? null : <div className="py-10 text-center text-xs text-muted-foreground">未找到匹配的脚本</div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((t) => (
              <div key={t.id} className="flex flex-col rounded-xl border border-border bg-background/60 p-3">
                <div className="mb-1.5 flex items-center gap-2">
                  <div className="grid size-8 shrink-0 place-items-center rounded-lg" style={{ background: `${t.color || "#888"}22` }}>
                    <ScriptIcon name={t.icon} className="size-4" style={{ color: t.color || "#888" }} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[13px] font-medium text-foreground">{t.title}</div>
                    <div className="text-[10px] text-muted-foreground">{t.platform}</div>
                  </div>
                </div>
                <p className="mb-2 text-[11px] leading-snug text-muted-foreground">{t.description}</p>
                <div className="mb-2 flex-1 space-y-1.5">
                  {t.inputs.map((inp) => (
                    <div key={inp.key}>
                      <label className="text-[10px] text-muted-foreground">{inp.label}</label>
                      {inp.type === "select" ? (
                        <select
                          value={(vals[t.id] || {})[inp.key] || ""}
                          onChange={(e) => setVals((v) => ({ ...v, [t.id]: { ...(v[t.id] || {}), [inp.key]: e.target.value } }))}
                          className={`${FIELD} h-7 text-[11px]`}
                        >
                          <option value="">选择…</option>
                          {(inp.options || []).map((o) => (
                            <option key={o} value={o}>
                              {o}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          value={(vals[t.id] || {})[inp.key] || ""}
                          onChange={(e) => setVals((v) => ({ ...v, [t.id]: { ...(v[t.id] || {}), [inp.key]: e.target.value } }))}
                          placeholder={inp.placeholder}
                          className={`${FIELD} h-7 text-[11px]`}
                        />
                      )}
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => onApply(buildScriptPrompt(t, vals[t.id] || {}), { kind: "script", title: t.title, category: t.category })}
                  className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-foreground py-1.5 text-[11.5px] font-medium text-background transition hover:opacity-90"
                >
                  <Zap className="size-3.5" /> 一键应用脚本
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

// ─────────────────────────── 灵感库 tab(自旧栈迁移) ───────────────────────────

function InspirationTab({ onApply }: { onApply: TabApply }) {
  const [items, setItems] = useState<InspirationItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cat, setCat] = useState("全部");
  const [sub, setSub] = useState("");
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState<InspirationItem | null>(null);
  const [broken, setBroken] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    let alive = true;
    // 97 条 curated 数据一次拉全,筛选/搜索全在客户端(与旧页逐次请求相比更顺滑)
    fetch("/api/inspirations")
      .then(async (r) => {
        if (!alive) return;
        if (!r.ok) throw new Error("加载失败");
        setItems(((await r.json()).items || []) as InspirationItem[]);
      })
      .catch(() => {
        if (alive) {
          setError("灵感库加载失败,请关闭后重试");
          setItems([]);
        }
      });
    return () => {
      alive = false;
    };
  }, []);

  const list = items || [];
  const catKeys = Array.from(new Set(list.map((i) => i.category)));
  const subs = cat === "全部" ? [] : Array.from(new Set(list.filter((i) => i.category === cat).map((i) => i.subCategory))).sort();
  const query = q.trim().toLowerCase();
  const filtered = list.filter((i) => {
    if (broken.has(i.id)) return false; // 预览图 404 的卡整卡不渲染,不留破图占位
    if (cat !== "全部" && i.category !== cat) return false;
    if (sub && i.subCategory !== sub) return false;
    if (query && !(i.category + i.subCategory + i.promptTemplate).toLowerCase().includes(query)) return false;
    return true;
  });

  return (
    <>
      <div className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-2">
        <div className="relative w-64">
          <Search className="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="自然语言搜索,如:拼贴海报、黏土插画…"
            className={`${FIELD} h-8 pl-8 text-xs`}
          />
        </div>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => {
              setCat("全部");
              setSub("");
            }}
            className={CHIP(cat === "全部")}
          >
            全部
          </button>
          {catKeys.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => {
                setCat(c);
                setSub("");
              }}
              className={CHIP(cat === c)}
            >
              {CAT_LABELS[c] || c}
            </button>
          ))}
        </div>
        {subs.length > 0 && (
          <div className="moyag-scroll flex flex-1 gap-1.5 overflow-x-auto">
            <button type="button" onClick={() => setSub("")} className={CHIP(sub === "")}>
              全部子类
            </button>
            {subs.map((s) => (
              <button key={s} type="button" onClick={() => setSub(s)} className={CHIP(sub === s)}>
                {s}
              </button>
            ))}
          </div>
        )}
      </div>
      {error && <div className="border-b border-border px-4 py-1.5 text-[11px] text-destructive">{error}</div>}
      <div className="moyag-scroll relative flex-1 overflow-y-auto p-4">
        {items === null ? (
          <div className="flex items-center gap-2 py-8 text-xs text-muted-foreground">
            <Loader2 className="size-4 animate-spin" /> 加载灵感库…
          </div>
        ) : filtered.length === 0 ? (
          error ? null : <div className="py-10 text-center text-xs text-muted-foreground">未找到匹配的灵感</div>
        ) : (
          <div className="columns-2 gap-3 md:columns-3 xl:columns-5">
            {filtered.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelected(item)}
                className="group relative mb-3 block w-full break-inside-avoid overflow-hidden rounded-xl border border-border bg-background/60 text-left transition hover:border-foreground/40"
              >
                {/* aspectRatio 预占位防瀑布流加载抖动;previewUrl 404 时整卡摘除 */}
                <img
                  src={item.previewUrl}
                  alt={item.subCategory}
                  loading="lazy"
                  style={{ aspectRatio: item.aspectRatio || "1 / 1" }}
                  className="w-full object-cover"
                  onError={() => setBroken((prev) => new Set(prev).add(item.id))}
                />
                <div className="absolute bottom-1.5 left-1.5 rounded-md bg-black/55 px-1.5 py-0.5 text-[10px] text-white opacity-0 transition-opacity group-hover:opacity-100">
                  {item.subCategory}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
      {selected && <InspirationDetail key={selected.id} item={selected} onApply={onApply} onClose={() => setSelected(null)} />}
    </>
  );
}

/** 详情弹层:可编辑 prompt + 产品参数 → 直接应用 / 带产品信息应用(行为对齐旧页 直接用/参数化) */
function InspirationDetail({ item, onApply, onClose }: { item: InspirationItem; onApply: TabApply; onClose: () => void }) {
  const [editPrompt, setEditPrompt] = useState(item.promptTemplate);
  const [productName, setProductName] = useState("");
  const [brandDesc, setBrandDesc] = useState("");
  const [platform, setPlatform] = useState("");
  const canApply = editPrompt.trim().length > 0;

  // 详情自己的 Esc:capture 阶段先于面板的 bubble 监听,stopPropagation 保证按层级只关内层
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT" || target.isContentEditable)) return;
      event.stopPropagation();
      onClose();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [onClose]);

  const applyAndClose = (prompt: string) => {
    onApply(prompt, {
      kind: "inspiration",
      title: item.subCategory,
      category: CAT_LABELS[item.category] || item.category,
      thumbUrl: item.previewUrl,
    });
    onClose();
  };

  return (
    // 局部模态:遮罩只盖创意库面板(absolute 相对面板),Dock/底部工具栏(z-35/40)仍在其上可点——有意为之
    <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/50 p-6" onClick={onClose}>
      <div
        className="moyag-scroll grid max-h-full w-full max-w-3xl grid-cols-1 gap-0 overflow-y-auto rounded-xl border border-border bg-card shadow-xl md:grid-cols-2 md:overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="grid max-h-[35vh] place-items-center overflow-hidden bg-muted/30 p-3 md:max-h-[70vh]">
          <img src={item.previewUrl} alt={item.subCategory} className="max-h-full max-w-full rounded-lg object-contain" />
        </div>
        <div className="moyag-scroll flex flex-col gap-2 p-4 md:max-h-[70vh] md:overflow-y-auto">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold text-foreground">{item.subCategory}</div>
              <div className="text-[10px] text-muted-foreground">{CAT_LABELS[item.category] || item.category}</div>
            </div>
            <button type="button" aria-label="关闭详情" onClick={onClose} className="rounded-md p-1 hover:bg-accent">
              <X className="size-4 text-muted-foreground" />
            </button>
          </div>
          <label className="text-[10px] text-muted-foreground">风格 Prompt(可编辑)</label>
          <textarea value={editPrompt} onChange={(e) => setEditPrompt(e.target.value)} rows={7} className={`${FIELD} moyag-scroll resize-none py-1.5 text-[11px] leading-relaxed`} />
          <label className="text-[10px] text-muted-foreground">产品名称(可选)</label>
          <input value={productName} onChange={(e) => setProductName(e.target.value)} placeholder="例如:便携咖啡杯" className={`${FIELD} h-8 text-xs`} />
          <label className="text-[10px] text-muted-foreground">品牌描述(可选)</label>
          <input value={brandDesc} onChange={(e) => setBrandDesc(e.target.value)} placeholder="例如:东方、松弛、高级" className={`${FIELD} h-8 text-xs`} />
          <label className="text-[10px] text-muted-foreground">目标平台(可选)</label>
          <select value={platform} onChange={(e) => setPlatform(e.target.value)} className={`${FIELD} h-8 text-xs`}>
            <option value="">不指定</option>
            {PLATFORM_OPTIONS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
          <div className="mt-1 flex gap-2">
            <button
              type="button"
              disabled={!canApply}
              onClick={() => applyAndClose(editPrompt.trim())}
              className="flex-1 rounded-lg border border-border py-1.5 text-[11.5px] text-foreground transition hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40"
            >
              直接应用
            </button>
            <button
              type="button"
              disabled={!canApply}
              onClick={() => applyAndClose(buildInspirationPrompt(editPrompt, { productName, brandDesc, platform }))}
              className="flex-1 rounded-lg bg-foreground py-1.5 text-[11.5px] font-medium text-background transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
            >
              带产品信息应用
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────── 场景规范 tab(自 hub 灵感库同源 /api/inspiration) ───────────────────────────
// 双向互通:hub 有的「场景模板 / 平台规范」也带进画布创意库。
// 场景→把整套需求 prompt 填进对话;平台→把尺寸/规范要求填进对话(都走 onApply,不代发)。

function ScenesTab({ onApply }: { onApply: TabApply }) {
  const [scenes, setScenes] = useState<SceneTemplate[] | null>(null);
  const [platforms, setPlatforms] = useState<PlatformSpec[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState("");

  useEffect(() => {
    let alive = true;
    fetch("/api/inspiration")
      .then(async (r) => {
        if (!alive) return;
        if (!r.ok) throw new Error("加载失败");
        const d = await r.json();
        setScenes((d.scenes || []) as SceneTemplate[]);
        setPlatforms((d.platforms || []) as PlatformSpec[]);
      })
      .catch(() => {
        if (alive) {
          setError("场景/平台加载失败,请关闭后重试");
          setScenes([]);
        }
      });
    return () => {
      alive = false;
    };
  }, []);

  const query = q.trim().toLowerCase();
  const scenesList = (scenes || []).filter(
    (s) => !query || (s.name + s.desc + s.deliverables.join("")).toLowerCase().includes(query)
  );
  const platList = platforms.filter(
    (p) => !query || (p.name + p.category + p.sizes.map((z) => z.label).join("")).toLowerCase().includes(query)
  );

  const platById = new Map(platforms.map((p) => [p.id, p]));

  return (
    <>
      <div className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-2">
        <div className="relative w-56">
          <Search className="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="搜索场景 / 平台…" className={`${FIELD} h-8 pl-8 text-xs`} />
        </div>
      </div>
      {error && <div className="border-b border-border px-4 py-1.5 text-[11px] text-destructive">{error}</div>}
      <div className="moyag-scroll flex-1 overflow-y-auto p-4">
        {scenes === null ? (
          <div className="flex items-center gap-2 py-8 text-xs text-muted-foreground">
            <Loader2 className="size-4 animate-spin" /> 加载场景…
          </div>
        ) : (
          <>
            <div className="mb-2 text-[11px] font-semibold tracking-wide text-muted-foreground">场景模板 · 一键把整套需求填进对话</div>
            {scenesList.length === 0 ? (
              <div className="py-4 text-center text-xs text-muted-foreground">未找到匹配的场景</div>
            ) : (
              <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {scenesList.map((s) => (
                  <div key={s.id} className="flex flex-col rounded-xl border border-border bg-background/60 p-3">
                    <div className="text-[13px] font-medium text-foreground">{s.name}</div>
                    <p className="mb-2 mt-0.5 line-clamp-2 text-[11px] leading-snug text-muted-foreground">{s.desc}</p>
                    <div className="mb-2 flex flex-wrap gap-1">
                      {s.deliverables.slice(0, 3).map((d) => (
                        <span key={d} className="rounded bg-foreground/[0.06] px-1.5 py-0.5 text-[10px] text-foreground/70">{d}</span>
                      ))}
                    </div>
                    {s.platforms.length > 0 && (
                      <div className="mb-2 flex flex-wrap gap-1">
                        {s.platforms.map((pid) => {
                          const pl = platById.get(pid);
                          return pl ? (
                            <button
                              key={pid}
                              type="button"
                              onClick={() => onApply(buildScenePlatformPrompt(s, pl), { kind: "scene", title: `${s.name} · ${pl.name}`, category: "场景模板" })}
                              title={`${s.name} · ${pl.name} 专属模板`}
                              className="rounded border border-border px-1.5 py-0.5 text-[10px] text-muted-foreground transition-colors hover:border-[#E87D70]/60 hover:text-[#E87D70]"
                            >
                              {pl.name}
                            </button>
                          ) : null;
                        })}
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => onApply(s.prompt, { kind: "scene", title: s.name, category: "场景模板" })}
                      className="mt-auto flex w-full items-center justify-center gap-1.5 rounded-lg bg-foreground py-1.5 text-[11.5px] font-medium text-background transition hover:opacity-90"
                    >
                      <Zap className="size-3.5" /> 应用场景
                    </button>
                  </div>
                ))}
              </div>
            )}
            {platList.length > 0 && (
              <>
                <div className="mb-2 text-[11px] font-semibold tracking-wide text-muted-foreground">平台规范 · 点卡片把尺寸/规范填进对话</div>
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {platList.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => onApply(buildPlatformHint(p), { kind: "platform", title: p.name, category: p.category })}
                      className="flex flex-col rounded-xl border border-border bg-background/60 p-3 text-left transition-colors hover:border-foreground/30"
                    >
                      <div className="mb-1 flex items-center justify-between gap-2">
                        <span className="truncate text-[13px] font-medium text-foreground">{p.name}</span>
                        <span className="shrink-0 text-[10px] text-muted-foreground">{p.category}</span>
                      </div>
                      <div className="space-y-0.5">
                        {p.sizes.slice(0, 3).map((z, i) => (
                          <div key={i} className="flex items-baseline justify-between gap-2 text-[11px]">
                            <span className="truncate text-muted-foreground">{z.label}</span>
                            <span className="shrink-0 font-mono text-[10px] tabular-nums text-foreground/80">{z.width}×{z.height}</span>
                          </div>
                        ))}
                      </div>
                      <span className="mt-2 text-[10px] text-[#E87D70]">按此规范 →</span>
                    </button>
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </div>
    </>
  );
}
