"use client";

/**
 * 资料库 hub(Phase 3b) —— 顶栏「资料库」四分区:品牌库 / 上传资料 / 灵感库 / 共享给我。
 * 品牌库·灵感库内嵌现有 BrandsView/InspirationView;上传资料是新建子系统
 * (上传+抽取走 /api/upload,落库/列/删走 /api/materials,企业级 tenant 共享)。
 * 灵感库分区 2026-07-19 曾减法撤下,2026-07-20 用户拍板恢复占位(第三位、默认仍落品牌库),
 * 与画布②创意库(CanvasCreativePanel 灵感库 tab)双入口并存、内容同宗。
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Download, FileText, Lightbulb, Loader2, Package, Palette, Share2, Trash2, Upload } from "@/components/moyag/icons";
import { BrandsView } from "./brands";
import { ProductsView } from "./products";
import { InspirationView } from "./inspiration";
import { SharedWithMeSection } from "./shared-with-me";
import { DockHandle, dockRunwayPx, dockStaticRunwayPx, useEdgeReveal } from "@/components/moyag/edge-dock";
import { useChromePinned } from "@/components/moyag/chrome-pin";
import { authFetch, useAuth } from "@/store/auth";
import {
  type ResourcesTab,
  peekResourcesInitialTab,
  clearResourcesInitialTab,
  RESOURCES_TAB_EVENT,
} from "./resources-nav";

const TABS: { key: ResourcesTab; label: string; Icon: typeof Palette }[] = [
  { key: "brands", label: "品牌库", Icon: Palette },
  { key: "products", label: "产品库", Icon: Package },
  { key: "materials", label: "上传资料", Icon: Upload },
  { key: "inspiration", label: "灵感库", Icon: Lightbulb },
  { key: "shared", label: "共享给我", Icon: Share2 },
];

export function ResourcesView() {
  // 初值只读不清(见 resources-nav),清空放到下方挂载 effect:渲染期无副作用,StrictMode 双调用也稳
  const [tab, setTab] = useState<ResourcesTab>(() => peekResourcesInitialTab() ?? "brands");
  useEffect(() => {
    clearResourcesInitialTab();
  }, []);
  // 同视图切分区:本视图已经挂着时「设初值 + go」不会重挂,只能靠事件(见 resources-nav)。
  // 目前唯一来源是品牌库弹窗里那句「另检测到 N 页产品页 → 去产品库」。
  useEffect(() => {
    const onTab = (e: Event) => {
      const next = (e as CustomEvent<ResourcesTab>).detail;
      if (next) setTab(next);
    };
    window.addEventListener(RESOURCES_TAB_EVENT, onTab);
    return () => window.removeEventListener(RESOURCES_TAB_EVENT, onTab);
  }, []);
  // 边缘唤出,与顶栏/项目库左栏同一份实现。peekKey 传当前分区 —— 换完重放 1.6s 初亮,
  // 让人看清自己落在哪一格。焦点在栏内时钉住:本坞是这五个分区的**唯一**入口,
  // 键盘用户 Tab 进来后被一次鼠标晃动收走,就等于再也进不去了。
  // chromePinned:新手引导正指着本栏时不许收起 —— 引导的聚光靠 bounding rect 打洞,
  // 栏一平移出屏,锚点判定当场落空,只剩一张居中卡片指着一片空白(见 chrome-pin.ts)。
  const [railFocused, setRailFocused] = useState(false);
  const chromePinned = useChromePinned();
  const { revealed: railRevealed, reveal: revealRail, active: railAutoHides } = useEdgeReveal({
    enabled: true,
    pinned: railFocused || chromePinned,
    peekKey: tab,
  });

  return (
    // 资料库是"扫视-选取"工作页:自铺安静底盖掉 body 的营销渐变(域内自治,不动全局),
    // 顶部只留一层极淡品牌色晕保留氛围——图底分离是本页可读性的地基。
    // 底刻意比卡片暗一档(卡=实色白/亮灰,见各分区 CARD):同亮度的"玻璃卡叠纯色底"没有分层
    <div className={cn(
      "relative flex min-h-0 flex-1 overflow-hidden",
      tab === "brands"
        ? "resources-brand-surface"
        : tab === "inspiration" || tab === "products" || tab === "materials" || tab === "shared"
          ? "bg-[#171717] dark:bg-[#171717]"
          : "bg-[oklch(0.965_0.008_292)] dark:bg-black",
    )}>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-56 dark:hidden"
        style={{ background: "radial-gradient(58% 100% at 50% 0%, color-mix(in oklab, var(--primary) 12%, transparent), transparent)" }}
      />
      {/* 左侧竖排 tab dock——按用户要求模仿画布 CanvasDock 的视觉语言
          (shell/按钮/强调 token 与 CanvasDock.tsx 的 DOCK_SHELL/BTN/BTN_ACCENT 同款);
          与画布纯图标不同,这里带 10px 小标签:内容页需要名称可见(也保住 e2e 按文字点 tab)。
          2026-08-13 定版:与顶栏同一套「边缘唤出」——平时只在左缘留一个把手,鼠标贴最左沿才滑出,
          现身时压在内容上。它因此**脱流成浮层**(原来是 shrink-0 的流内一列):
          留在流里就等于永久占着那条竖带,而那正是要消灭的空白。
          内容只让开把手那点宽;隐现不生效的设备(触屏)按整条胶囊让位,见下方 padding。
          与 CanvasDock 共用 useEdgeReveal/DockHandle 一份,免得两条左栏的手感各漂各的。 */}
      <div className="pointer-events-none absolute inset-y-0 left-0 z-20">
        {!railRevealed && (
          <div className="pointer-events-auto">
            <DockHandle onReveal={revealRail} revealOnHover label="展开资料库分区" />
          </div>
        )}
        {/* ⚠️藏是**平移**不是卸载。卸载会同时打掉三件事:引导的 data-resources-rail 锚点、
            键盘用户进入这五个分区的唯一通路、以及 e2e 按文字点 tab。顶栏就是恒挂载 +
            transform(见 app-shell 的 -translate-y-full),这里照抄它。 */}
        <div
          onFocusCapture={() => setRailFocused(true)}
          onBlurCapture={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setRailFocused(false);
          }}
          className={`pointer-events-auto absolute left-4 top-1/2 -translate-y-1/2 transition-transform duration-200 ease-out ${
            railRevealed ? "" : "pointer-events-none -translate-x-[calc(100%+2rem)]"
          }`}
        >
          {/* data-resources-rail 是新手引导的聚光锚点(来自 feat/onboarding-guide,那 12 个提交至今未推 origin)。
              ⚠️它只存在于生产 release 树,origin/main 上没有 —— 从 git 打 delta 覆盖本文件会把它删掉,
              引导走到这一步就找不到高亮目标。发车前置哈希闸就是这么把它拦下来的,别再摘。 */}
          <div data-resources-rail className="flex flex-col items-center gap-1 rounded-xl border border-border canvas-dock-surface p-1.5">
            {TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                title={t.label}
                onClick={() => setTab(t.key)}
                className={`flex w-12 flex-col items-center gap-0.5 rounded-lg py-1.5 transition-colors ${
                  tab === t.key ? "bg-[#C94E58] text-white shadow-sm" : "text-muted-foreground hover:bg-accent hover:text-foreground"
                }`}
              >
                <t.Icon className="size-[18px]" />
              </button>
            ))}
          </div>
        </div>
      </div>
      {/* 恒显设备(触屏/无鼠标)按整条胶囊让位:那里栏永远在场,还按把手宽让位就是
          把品牌库每一行的色块永久埋在栏底下 —— 恒显与隐现是两个数,别只用一个。 */}
      <div
        className="relative z-10 flex min-h-0 flex-1 flex-col overflow-hidden"
        style={{ paddingLeft: railAutoHides ? dockRunwayPx() : dockStaticRunwayPx() }}
      >
        {tab === "brands" && <BrandsView />}
        {tab === "products" && <ProductsView />}
        {tab === "materials" && <MaterialsSection />}
        {tab === "inspiration" && <InspirationView />}
        {tab === "shared" && <SharedWithMeSection />}
      </div>
    </div>
  );
}

interface MaterialItem {
  id: string;
  name: string;
  fileUrl: string;
  fileType: string | null;
  size: number | null;
  summary: string | null;
  createdAt: string;
}

function MaterialsSection() {
  const [items, setItems] = useState<MaterialItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const token = useAuth((s) => s.token); // 资料落库需鉴权:未登录时禁用上传,避免白跑 /api/upload(OCR 计费+落盘)后被 401
  // 身份纪元:登录/登出后资料列表跟身份重拉(与 projects.tsx 同款,防旧身份视图残留)
  const identityId = useAuth((s) => s.user?.id);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await authFetch("/api/materials");
      const data = (await res.json().catch(() => ({}))) as { materials?: MaterialItem[]; error?: string };
      if (res.ok) setItems(data.materials || []);
      else setError(data.error || "加载失败");
    } catch {
      setError("加载失败");
    } finally {
      setLoading(false);
    }
    // 身份变化即重拉(identityId 仅作重跑信号,load 体内不直接消费)
  }, [identityId]);

  useEffect(() => {
    // 首屏拉取企业资料 —— 与服务端同步的副作用;load() 内的 setLoading 是必要的即时反馈
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!token) {
      setError("请先登录后再上传资料");
      return;
    }
    setUploading(true);
    setError(null);
    try {
      // 1) 上传 + 文本抽取(无需鉴权)。scope=material:资料库要整本落库供 AI 全目录检索,
      //    走更高抽取上限(brief 输入不带此标记,保持默认上限,避免其 LLM 成本被带高)。
      const fd = new FormData();
      fd.append("file", file);
      fd.append("scope", "material");
      const upRes = await fetch("/api/upload", { method: "POST", body: fd });
      const up = (await upRes.json().catch(() => ({}))) as {
        url?: string;
        fileName?: string;
        size?: number;
        parsedText?: string;
        summary?: string;
        error?: string;
      };
      if (!upRes.ok || !up.url) throw new Error(up.error || "上传失败");
      // 2) 落库(企业级,需鉴权)
      const ext = file.name.split(".").pop()?.toLowerCase() || null;
      const perRes = await authFetch("/api/materials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: up.fileName || file.name,
          fileUrl: up.url,
          fileType: ext,
          size: up.size ?? file.size,
          parsedText: up.parsedText,
          summary: up.summary,
        }),
      });
      if (!perRes.ok) {
        const d = (await perRes.json().catch(() => ({}))) as { error?: string };
        throw new Error(d.error || "保存失败");
      }
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "上传失败");
    } finally {
      setUploading(false);
    }
  };

  const del = async (id: string, name: string) => {
    // 企业级共享:删除对同公司同事同时生效且不可恢复,先确认
    if (!window.confirm(`确认删除「${name}」?\n资料为全公司共享,删除后同事也将无法再看到,且不可恢复。`)) return;
    try {
      const res = await authFetch(`/api/materials?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      if (res.ok) {
        setItems((cur) => cur.filter((m) => m.id !== id));
        return;
      }
      const d = (await res.json().catch(() => ({}))) as { error?: string };
      setError(d.error || "删除失败");
    } catch {
      setError("删除失败，请重试");
    }
  };

  return (
    <div className="moyag-scroll flex-1 overflow-y-auto px-4 py-6 md:px-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-[22px] font-bold tracking-tight md:text-2xl">上传的生产资料</h2>
          </div>
          <p className="mt-1.5 text-[13px] text-muted-foreground">公司 PPT / PDF / 文档等，同公司同事共享；上传时自动抽取文本供 AI 参考</p>
        </div>
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={uploading || !token}
          title={!token ? "请先登录后再上传" : undefined}
          className="flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground transition hover:brightness-110 disabled:opacity-50"
        >
          {uploading ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}
          {uploading ? "上传中…" : "上传资料"}
        </button>
        <input
          ref={fileRef}
          type="file"
          className="hidden"
          onChange={onFile}
          accept=".pdf,.ppt,.pptx,.doc,.docx,.txt,.md,.xls,.xlsx,.csv"
        />
      </div>

      {error && <div className="mb-3 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">{error}</div>}

      {loading ? (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" /> 加载中…
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border py-12 text-center text-sm text-muted-foreground">
          还没有上传资料。点右上「上传资料」添加公司 PPT / PDF，供全公司同事和 AI 参考。
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((m) => (
            // 实色卡(非全局玻璃 bg-card):与 hub 微暗底拉开一档亮度,见 InspirationView 的 CARD 说明
            <div
              key={m.id}
              className="group flex items-start gap-3 rounded-xl border border-white/10 bg-[#202020] p-3 shadow-sm"
            >
              <FileText className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-medium" title={m.name}>{m.name}</div>
                <div className="mt-0.5 text-[11px] text-muted-foreground">
                  {m.size ? `${(m.size / 1024).toFixed(0)} KB · ` : ""}
                  {new Date(m.createdAt).toLocaleDateString()}
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                <a
                  href={m.fileUrl}
                  target="_blank"
                  rel="noreferrer"
                  title="下载 / 查看"
                  className="grid size-7 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                >
                  <Download className="size-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => del(m.id, m.name)}
                  title="删除"
                  className="grid size-7 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                >
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
