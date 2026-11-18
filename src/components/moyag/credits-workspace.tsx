"use client";

import { useEffect, useId, useRef, useState, type RefObject } from "react";
import { Activity, CheckCircle2, ChevronDown, RefreshCw } from "@/components/moyag/icons";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { authFetch, requireLogin } from "@/store/auth";
import type { CreditWorkspaceEntry, TokenWorkspaceEntry } from "@/lib/billing/account-workspace";
import type { TokenPriceReference } from "@/lib/billing/token-price-reference";
import type { TOKEN_OPERATION_LIMITS } from "@/lib/billing/token-credit-policy";
import styles from "./credits-workspace.module.css";

type View = "credits" | "tokens";
type WireEntry<T> = Omit<T, "time"> & { time: string };
type Entry = WireEntry<CreditWorkspaceEntry> | WireEntry<TokenWorkspaceEntry>;
type Page = { items: Entry[]; nextCursor: string | null; tokenLimits?: typeof TOKEN_OPERATION_LIMITS };
type Prices = { items: TokenPriceReference[]; verifiedOn: string };

const refreshInterval = 3_000;
const refreshFeedbackTime = 380;
const numberFormat = new Intl.NumberFormat("zh-CN");
const dateFormat = new Intl.DateTimeFormat("zh-CN", {
  year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit",
});
const formatCount = (value: number | null) => value === null ? "—" : numberFormat.format(value);

const creditNames = new Map(Object.entries({
  image: "生成图片", image_accelerated: "加速生成图片", video: "生成视频", model3d: "生成 3D 模型", ecommerce: "电商创作",
  agent: "Agent 操作", token_usage: "模型 Token 消耗", recharge: "充值", refund: "退回积分", model_usage: "模型实际用量", model_usage_adjustment: "用量结算退回", admin: "积分调整",
  signup: "注册赠送", signup_invite: "邀请码赠送", expire: "积分过期", subscription: "套餐发放",
  render: "视频渲染", narration: "生成口播", narration_kling: "生成口播", cad: "CAD 建模",
  cutout: "图片抠图", convert: "格式转换", accelerate_lane: "加速通道",
}));
const usageNames = new Map(Object.entries({
  canvas_agent: "画布 Agent", cad_agent: "CAD Agent", drawing_recognition: "图纸识别",
  editing_assistant: "剪辑助手", batch_cut_chat: "批量混剪对话", image: "生成图片", video: "生成视频", revision_prompt: "改写视频提示词",
  canvas_chat: "画布对话", video_polish: "润色视频文案", video_expand: "扩写视频提示词", script_compile: "编译剪辑脚本",
  vision_analysis: "视觉分析", project_agent: "项目 Agent", ecommerce_plan: "电商方案预览", ecommerce: "电商创作",
}));
const autoCutNames = new Map(Object.entries({
  evidence_extract: "提取证据", visual_inventory: "识别视频素材", semantic_rerank: "素材语义重排",
  second_pass_analysis: "二次视觉分析", script_compile: "编译脚本",
}));

function usageLabel(operation: string) {
  if (operation.startsWith("auto_cut:")) {
    const detail = autoCutNames.get(operation.slice("auto_cut:".length));
    return detail ? "自动剪辑 · " + detail : "自动剪辑";
  }
  return usageNames.get(operation) ?? "模型调用";
}

function TokenPricesDialog({ open, onOpenChange, trigger }: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trigger: RefObject<HTMLButtonElement | null>;
}) {
  const [prices, setPrices] = useState<Prices | null>(null);
  const [error, setError] = useState(false);
  const [request, setRequest] = useState(0);

  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    authFetch("/api/credits/token-prices", { signal: controller.signal, cache: "no-store" })
      .then(async response => {
        if (!response.ok) throw new Error();
        const data = await response.json() as Prices;
        if (!controller.signal.aborted) setPrices(data);
      })
      .catch(() => { if (!controller.signal.aborted) setError(true); });
    return () => controller.abort();
  }, [open, request]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85dvh] overflow-y-auto sm:max-w-xl" onCloseAutoFocus={event => {
        event.preventDefault();
        trigger.current?.focus();
      }}>
        <DialogHeader>
          <DialogTitle>Token 价格参考</DialogTitle>
          <DialogDescription>按模型、通道和规格列出参考单价。积分扣费以积分明细为准。</DialogDescription>
        </DialogHeader>
        {error ? <div role="status" className="flex flex-wrap items-center gap-3 text-sm">
          暂时无法读取价格。
          <Button size="sm" variant="outline" onClick={() => { setError(false); setRequest(v => v + 1); }}>重试</Button>
        </div> : !prices ? <p role="status" className="text-sm text-muted-foreground">正在读取价格…</p> : (
          <div>
            <p className="mb-3 text-xs text-muted-foreground">公开参考价核验于 {prices.verifiedOn}，实际账单以供应商账户为准。</p>
            <ul className="divide-y divide-border">
              {prices.items.map(item => (
                <li key={item.model} className="py-3 text-sm">
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 break-all">
                    <strong>{item.model}</strong>
                    <span className="text-xs text-muted-foreground">{item.provider}</span>
                    {item.visibility === "admin" && <span className="rounded border border-border px-1.5 text-xs text-muted-foreground">管理员参考</span>}
                  </div>
                  <div className="mt-1 tabular-nums">{item.price}</div>
                  <div className="mt-0.5 text-xs text-muted-foreground">{item.terms}{item.source && <> · <a href={item.source} target="_blank" rel="noreferrer" className="underline underline-offset-2">价格来源</a></>}</div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

export function CreditsWorkspace() {
  const panelId = useId();
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<View>("credits");
  const [cursor, setCursor] = useState<string | null>(null);
  const [request, setRequest] = useState(0);
  const manualRefresh = useRef(false);
  const [refreshState, setRefreshState] = useState<"idle" | "refreshing" | "updated">("idle");
  const [pricesOpen, setPricesOpen] = useState(false);
  const pricesTrigger = useRef<HTMLButtonElement>(null);
  const key = view + ":" + (cursor ?? "");
  const [result, setResult] = useState<{ key: string; page?: Page; checkedAt?: number; error?: string } | null>(null);
  const current = result?.key === key ? result : null;

  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    let feedbackTimer: ReturnType<typeof setTimeout> | undefined;
    const poll = async () => {
      const manual = manualRefresh.current;
      const startedAt = manual ? performance.now() : 0;
      try {
        if (!manual && !cursor && document.visibilityState === "hidden") return;
        const params = new URLSearchParams({ view });
        if (cursor) params.set("cursor", cursor);
        const response = await authFetch("/api/credits/workspace?" + params, { signal: controller.signal, cache: "no-store" });
        if (!response.ok) throw new Error("读取明细失败");
        const page = await response.json() as Page;
        if (controller.signal.aborted) return;
        setResult({ key, page, checkedAt: Date.now() });
        if (manual) {
          const feedbackDelay = Math.max(0, refreshFeedbackTime - (performance.now() - startedAt));
          feedbackTimer = setTimeout(() => {
            manualRefresh.current = false;
            setRefreshState("updated");
            feedbackTimer = setTimeout(() => setRefreshState("idle"), 1_000);
          }, feedbackDelay);
        }
      } catch {
        if (controller.signal.aborted) return;
        setResult(previous => ({
          ...(previous?.key === key ? previous : { key }), error: "暂时无法更新明细",
        }));
        if (manual) {
          manualRefresh.current = false;
          setRefreshState("idle");
        }
      } finally {
        if (!controller.signal.aborted && !cursor) timer = setTimeout(poll, refreshInterval);
      }
    };
    void poll();
    return () => {
      controller.abort();
      clearTimeout(timer);
      clearTimeout(feedbackTimer);
    };
  }, [open, view, cursor, key, request]);

  const refresh = () => {
    if (manualRefresh.current) return;
    manualRefresh.current = true;
    setRefreshState("refreshing");
    setRequest(value => value + 1);
  };
  const resetRefreshFeedback = () => {
    manualRefresh.current = false;
    setRefreshState("idle");
  };
  const changeCursor = (next: string | null) => {
    resetRefreshFeedback();
    setCursor(next);
  };
  const refreshLabel = refreshState === "refreshing" ? "刷新中" : refreshState === "updated" ? "已更新" : "刷新";
  const items = current?.page?.items ?? [];
  const tokenLimits = current?.page?.tokenLimits;
  const content = (
    <>
      <div className="my-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>
          {view === "credits" ? "按操作查看扣除、退回和余额变化" : "模型完成后显示实际回传的用量；未上报的字段显示为「—」"}
        </span>
        <div className="flex items-center gap-2">
          {current?.checkedAt && <span>{cursor ? "历史记录" : "更新于 " + new Date(current.checkedAt).toLocaleTimeString("zh-CN", { hour12: false })}</span>}
          <Button variant="ghost" size="sm" onClick={refresh} aria-label="刷新明细"
            aria-disabled={refreshState === "refreshing"} className="h-8 min-w-20 justify-start px-2">
            {refreshState === "updated"
              ? <CheckCircle2 aria-hidden className={`size-3.5 text-emerald-600 dark:text-emerald-400 ${styles.updated}`} />
              : <RefreshCw aria-hidden className={`size-3.5 ${refreshState === "refreshing" ? styles.refreshing : ""}`} />}
            {refreshLabel}
          </Button>
          <span role="status" className="sr-only">{refreshState !== "idle" && refreshLabel}</span>
        </div>
      </div>
      {tokenLimits && <p className="mb-3 text-xs text-muted-foreground">
        已配置费率的调用按回传用量合计扣分。单次上限：画布对话 {tokenLimits.canvas_agent} 分，CAD 对话 {tokenLimits.cad_agent} 分，
        图纸识别 {tokenLimits.drawing_recognition} 分，改写视频提示词 {tokenLimits.revision_prompt} 分。
      </p>}
      {current?.error && <p role="status" className="rounded-lg border border-border p-3 text-sm">{current.error}，可点击刷新重试。</p>}
      {!current && <p role="status" className="py-8 text-center text-sm text-muted-foreground">正在读取明细…</p>}
      {current?.page && (items.length ? (
        <div className="overflow-x-auto rounded-xl border border-border" role="region" aria-label={view === "credits" ? "积分明细表" : "Token 消耗表"} tabIndex={0}>
          <table className="w-full min-w-[280px] text-sm">
            <thead className="border-b border-border bg-muted/40 text-xs text-muted-foreground">
              <tr>
                <th scope="col" className="px-3 py-2.5 text-left font-medium">操作</th>
                <th scope="col" className="px-3 py-2.5 text-left font-medium">时间</th>
                {view === "credits" ? <>
                  <th scope="col" className="px-3 py-2.5 text-right font-medium">积分变动</th>
                  <th scope="col" className="px-3 py-2.5 text-right font-medium">变动后余额</th>
                </> : <>
                  <th scope="col" className="hidden px-3 py-2.5 text-right font-medium sm:table-cell">输入</th>
                  <th scope="col" className="hidden px-3 py-2.5 text-right font-medium sm:table-cell">输出</th>
                  <th scope="col" className="whitespace-nowrap px-3 py-2.5 text-right font-medium">总 Token</th>
                </>}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {items.map(item => (
                <tr key={item.id}>
                  <td className="px-3 py-2.5">
                    <div className="font-medium">{"delta" in item ? creditNames.get(item.reason) ?? "积分操作" : usageLabel(item.operation)}</div>
                    {item.model && <div className="max-w-[13rem] break-all text-xs text-muted-foreground">{item.model}</div>}
                    {"inputTokens" in item && (item.inputTokens !== null || item.outputTokens !== null) && (
                      <div className="text-xs tabular-nums text-muted-foreground sm:hidden">
                        输入 {formatCount(item.inputTokens)} · 输出 {formatCount(item.outputTokens)}
                      </div>
                    )}
                  </td>
                  <td className="px-3 py-2.5 text-xs tabular-nums text-muted-foreground sm:whitespace-nowrap">
                    <time dateTime={item.time}>{dateFormat.format(new Date(item.time))}</time>
                  </td>
                  {"delta" in item ? <>
                    <td className={"px-3 py-2.5 text-right font-semibold tabular-nums " + (item.delta > 0 ? "text-emerald-700 dark:text-emerald-400" : "")}>{item.delta > 0 ? "+" : ""}{numberFormat.format(item.delta)}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums text-muted-foreground">{numberFormat.format(item.balanceAfter)}</td>
                  </> : <>
                    <td className="hidden px-3 py-2.5 text-right tabular-nums sm:table-cell">{formatCount(item.inputTokens)}</td>
                    <td className="hidden px-3 py-2.5 text-right tabular-nums sm:table-cell">{formatCount(item.outputTokens)}</td>
                    <td className="px-3 py-2.5 text-right font-medium tabular-nums">
                      {formatCount(item.totalTokens)}
                      {item.totalTokens === null && item.inputTokens === null && item.outputTokens === null && <div className="whitespace-nowrap text-xs font-normal text-muted-foreground">未上报</div>}
                    </td>
                  </>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <p className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
        {view === "credits" ? "暂无积分流水" : "暂无已采集的模型调用记录"}
      </p>)}
      {current?.page && (cursor || current.page.nextCursor) && <div className="mt-3 flex flex-wrap justify-end gap-2">
        {cursor && <Button size="sm" variant="ghost" onClick={() => changeCursor(null)}>回到最新</Button>}
        {current.page.nextCursor && <Button size="sm" variant="outline" onClick={() => changeCursor(current.page!.nextCursor)}>更早记录</Button>}
      </div>}
    </>
  );

  return (
    <section aria-label="积分工作台" className="overflow-hidden rounded-2xl border border-border bg-card">
      <button type="button" aria-expanded={open} aria-controls={panelId} onClick={() => {
        if (open || requireLogin("请先登录以查看积分和 Token 明细")) {
          resetRefreshFeedback();
          setOpen(!open);
        }
      }}
        className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-muted/30 focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-ring sm:px-5">
        <Activity className="size-4 shrink-0 text-muted-foreground" aria-hidden />
        <span className="flex-1 text-sm font-semibold">积分工作台</span>
        <span className="hidden text-xs text-muted-foreground sm:inline">积分明细与 Token 消耗</span>
        <ChevronDown aria-hidden className={"size-4 shrink-0 text-muted-foreground motion-safe:transition-transform " + (open ? "rotate-180" : "")} />
      </button>
      <div id={panelId} data-open={open} inert={!open} className={styles.panel}>
        <div className={styles.panelClip}>
          <div className="border-t border-border px-4 pb-4 pt-3 sm:px-5">
            <Tabs value={view} onValueChange={next => { setView(next as View); changeCursor(null); }}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <TabsList aria-label="明细类型" data-view={view} className={`relative inline-grid grid-cols-2 ${styles.tabs}`}>
                  <TabsTrigger value="credits">积分明细</TabsTrigger>
                  <TabsTrigger value="tokens">Token 消耗</TabsTrigger>
                </TabsList>
                {view === "tokens" && <Button ref={pricesTrigger} variant="flat" size="sm" onClick={() => setPricesOpen(true)}>查看 Token 价格</Button>}
              </div>
              <TabsContent value="credits">{view === "credits" && <div className={styles.tabBody}>{content}</div>}</TabsContent>
              <TabsContent value="tokens">{view === "tokens" && <div className={styles.tabBody}>{content}</div>}</TabsContent>
            </Tabs>
            <TokenPricesDialog open={pricesOpen} onOpenChange={setPricesOpen} trigger={pricesTrigger} />
          </div>
        </div>
      </div>
    </section>
  );
}
