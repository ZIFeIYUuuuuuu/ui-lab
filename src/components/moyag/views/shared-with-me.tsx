"use client";

/**
 * 「共享给我」分区(Phase 4) —— 分享收件箱 + 发件箱 + 全公司画廊三视图。
 * 收到的:查看只读快照 / 存为自己的副本(fork,与源画布解耦)。
 * 我分享的:管理并撤销自己发出的分享(快照分享可随时撤销,兑现分享弹窗的承诺)。
 * 全公司:浏览本企业所有同事的画布(活画布只读视图)——只能看;
 *   二次加工(存副本再编辑)刻意只保留在"定向分享"这条路上,可见性与加工权分离。
 */

import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Building2, Copy, Eye, Inbox, Loader2, Send, Trash2, X } from "@/components/moyag/icons";
import { authFetch, useAuth } from "@/store/auth";
import type { CanvasElement } from "@/lib/canvas/types";

type Box = "received" | "sent" | "company";

interface GrantItem {
  id: string;
  title: string;
  allowCopy: boolean;
  createdAt: string;
  owner?: { id: string; name: string | null; email: string };
  grantee?: { id: string; name: string | null; email: string };
  /** 全公司视图专用:画布所属项目名(分享卡片无此字段) */
  projectTitle?: string;
}

interface ViewingSnapshot {
  title: string;
  elements: CanvasElement[];
  /** 查看器标签:分享=「快照」,全公司=「画布」(活视图) */
  kind: "快照" | "画布";
}

const personLabel = (p?: { name: string | null; email: string }) => p?.name || p?.email || "同事";

export function SharedWithMeSection() {
  const [box, setBox] = useState<Box>("received");
  const [items, setItems] = useState<GrantItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [viewing, setViewing] = useState<ViewingSnapshot | null>(null);
  const [noTenant, setNoTenant] = useState(false);
  // 身份纪元:登录/登出后分享清单跟身份重拉(与 projects.tsx 同款,防旧身份视图残留)
  const identityId = useAuth((s) => s.user?.id);

  const load = useCallback(async (which: Box) => {
    setLoading(true);
    setError(null);
    try {
      if (which === "company") {
        const res = await authFetch(`/api/tenant/canvases`);
        const data = (await res.json().catch(() => ({}))) as {
          canvases?: { id: string; title: string; projectTitle: string; owner: GrantItem["owner"]; updatedAt: string }[];
          noTenant?: boolean;
          error?: string;
        };
        if (res.ok) {
          setNoTenant(Boolean(data.noTenant));
          // 归一成卡片项:createdAt 槽位放"最近编辑时间",卡片上只用于展示日期
          setItems(
            (data.canvases || []).map((c) => ({
              id: c.id,
              title: c.title,
              allowCopy: false,
              createdAt: c.updatedAt,
              owner: c.owner,
              projectTitle: c.projectTitle,
            }))
          );
        } else setError(data.error || "加载失败");
      } else {
        const res = await authFetch(`/api/canvas/share-grants?box=${which}`);
        const data = (await res.json().catch(() => ({}))) as { grants?: GrantItem[]; error?: string };
        if (res.ok) setItems(data.grants || []);
        else setError(data.error || "加载失败");
      }
    } catch {
      setError("加载失败");
    } finally {
      setLoading(false);
    }
    // 身份变化即重拉(identityId 仅作重跑信号,load 体内不直接消费)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [identityId]);

  useEffect(() => {
    // 切换收件箱/发件箱即重拉;load 内的 setLoading 是必要的即时反馈
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load(box);
  }, [box, load]);

  const view = async (grant: GrantItem) => {
    setBusyId(grant.id);
    setError(null);
    try {
      if (box === "company") {
        // 全公司视图:读活画布只读元素(服务端同租户校验+消毒)
        const res = await authFetch(`/api/tenant/canvases/${encodeURIComponent(grant.id)}`);
        const data = (await res.json().catch(() => ({}))) as {
          canvas?: { title: string; elements: CanvasElement[] };
          error?: string;
        };
        if (!res.ok || !data.canvas) throw new Error(data.error || "读取画布失败");
        setViewing({ title: data.canvas.title, elements: data.canvas.elements, kind: "画布" });
      } else {
        const res = await authFetch(`/api/canvas/share-grants/${encodeURIComponent(grant.id)}`);
        const data = (await res.json().catch(() => ({}))) as {
          grant?: { title: string; snapshot: { elements: CanvasElement[] } };
          error?: string;
        };
        if (!res.ok || !data.grant) throw new Error(data.error || "读取分享失败");
        setViewing({ title: data.grant.title, elements: data.grant.snapshot.elements, kind: "快照" });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "读取失败");
    } finally {
      setBusyId(null);
    }
  };

  const copy = async (grant: GrantItem) => {
    setBusyId(grant.id);
    setError(null);
    setNotice(null);
    try {
      const res = await authFetch(`/api/canvas/share-grants/${encodeURIComponent(grant.id)}/copy`, { method: "POST" });
      const data = (await res.json().catch(() => ({}))) as { copy?: { name: string; reused?: boolean }; error?: string };
      if (!res.ok || !data.copy) throw new Error(data.error || "保存副本失败");
      setNotice(
        data.copy.reused
          ? `已在你的项目里找到之前保存的副本「${data.copy.name}」,未重复创建。`
          : `✅ 已保存为你的画布「${data.copy.name}」,在你的项目里可以继续编辑。`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "保存副本失败");
    } finally {
      setBusyId(null);
    }
  };

  const revoke = async (grant: GrantItem) => {
    if (!window.confirm(`撤销分享给「${personLabel(grant.grantee)}」的「${grant.title}」?\n撤销后对方将无法再查看此快照。`)) return;
    setBusyId(grant.id);
    setError(null);
    try {
      const res = await authFetch(`/api/canvas/share-grants/${encodeURIComponent(grant.id)}/revoke`, { method: "POST" });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error || "撤销失败");
      }
      setItems((cur) => cur.filter((g) => g.id !== grant.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "撤销失败");
    } finally {
      setBusyId(null);
    }
  };

  const SUB_TABS: { key: Box; label: string; Icon: typeof Inbox }[] = [
    { key: "received", label: "收到的", Icon: Inbox },
    { key: "sent", label: "我分享的", Icon: Send },
    { key: "company", label: "全公司", Icon: Building2 },
  ];

  return (
    <div className="moyag-scroll flex-1 overflow-y-auto px-4 py-6 md:px-8">
      <div className="mb-4">
        <h2 className="text-lg font-bold">共享画布</h2>
        <p className="text-sm text-muted-foreground">
          同事定向分享给你的画布快照(可存副本再加工)、你分享出去可随时撤销的快照,以及全公司同事的画布(仅浏览)
        </p>
      </div>

      <div className="mb-4 inline-flex rounded-lg border border-border p-0.5">
        {SUB_TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => {
              setBox(t.key);
              setNotice(null);
            }}
            className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm transition-colors ${
              box === t.key ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <t.Icon className="size-4" /> {t.label}
          </button>
        ))}
      </div>

      {error && <div className="mb-3 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">{error}</div>}
      {notice && <div className="mb-3 rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground">{notice}</div>}

      {loading ? (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" /> 加载中…
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border py-12 text-center text-sm text-muted-foreground">
          {box === "company" ? <Building2 className="size-6" /> : <Inbox className="size-6" />}
          {box === "received" && "还没有同事给你分享画布。让同事在画布左侧 Dock 点「分享给同事」即可。"}
          {box === "sent" && "你还没有分享过画布。在画布左侧 Dock 点「分享给同事」分享给企业内的同事。"}
          {box === "company" &&
            (noTenant
              ? "你还没有加入企业租户,由管理员分配加入后,这里就能浏览全公司的画布。"
              : "公司里还没有画布。同事在项目里创建画布后,这里就能看到。")}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((grant) => (
            <div key={grant.id} className="flex items-start gap-3 rounded-xl border border-border bg-card p-3">
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-medium" title={grant.title}>
                  {grant.title}
                </div>
                <div className="mt-0.5 truncate text-[11px] text-muted-foreground">
                  {box === "sent" ? `分享给 ${personLabel(grant.grantee)}` : `来自 ${personLabel(grant.owner)}`}
                  {box === "company" && grant.projectTitle ? ` · ${grant.projectTitle}` : ""} ·{" "}
                  {new Date(grant.createdAt).toLocaleDateString()}
                  {box === "received" && !grant.allowCopy && " · 仅查看"}
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => void view(grant)}
                  disabled={busyId === grant.id}
                  title="查看"
                  className="grid size-7 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:opacity-50"
                >
                  {busyId === grant.id ? <Loader2 className="size-3.5 animate-spin" /> : <Eye className="size-3.5" />}
                </button>
                {box === "received" && grant.allowCopy && (
                  <button
                    type="button"
                    onClick={() => void copy(grant)}
                    disabled={busyId === grant.id}
                    title="保存为我的副本"
                    className="grid size-7 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:opacity-50"
                  >
                    <Copy className="size-3.5" />
                  </button>
                )}
                {box === "sent" && (
                  <button
                    type="button"
                    onClick={() => void revoke(grant)}
                    disabled={busyId === grant.id}
                    title="撤销分享"
                    className="grid size-7 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:opacity-50"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {viewing && (
        <GrantSnapshotViewer title={viewing.title} kind={viewing.kind} elements={viewing.elements} onClose={() => setViewing(null)} />
      )}
    </div>
  );
}

/** 快照包围盒(纯逻辑,可单测):负坐标/单元素/超大画布/除零都安全 */
export function computeSnapshotBox(elements: CanvasElement[]): { minX: number; minY: number; width: number; height: number } {
  const visible = elements.filter((el) => el && Number.isFinite(el.x) && Number.isFinite(el.y));
  if (!visible.length) return { minX: 0, minY: 0, width: 800, height: 520 };
  const minX = Math.min(...visible.map((el) => el.x));
  const minY = Math.min(...visible.map((el) => el.y));
  const maxX = Math.max(...visible.map((el) => el.x + (el.width || 200)));
  const maxY = Math.max(...visible.map((el) => el.y + (el.height || 150)));
  return { minX, minY, width: Math.max(maxX - minX, 1), height: Math.max(maxY - minY, 1) };
}

/** 只读查看器:按元素包围盒缩放适配,图片/视频/文本最小可用渲染;不挂编辑器、无任何写路径。
 * kind=「快照」(分享的冻结内容)或「画布」(全公司的活画布只读视图),仅影响标题与空态文案 */
function GrantSnapshotViewer({
  title,
  kind = "快照",
  elements,
  onClose,
}: {
  title: string;
  kind?: "快照" | "画布";
  elements: CanvasElement[];
  onClose: () => void;
}) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const visible = elements.filter((el) => el && Number.isFinite(el.x) && Number.isFinite(el.y));
  const box = computeSnapshotBox(elements);
  const scale = Math.min(1, 860 / box.width, 540 / box.height);

  const elementMedia = (el: CanvasElement): { url?: string; kind?: string; label?: string } => {
    const meta = (el.metadata || {}) as Record<string, unknown>;
    const url = typeof meta.url === "string" ? meta.url : undefined;
    const kind = typeof meta.kind === "string" ? meta.kind : undefined;
    const label = typeof meta.label === "string" ? meta.label : undefined;
    return { url, kind, label };
  };

  if (typeof document === "undefined") return null;
  return createPortal(
    <div className="fixed inset-0 z-[95] flex items-center justify-center bg-black/50" onClick={onClose}>
      <div
        className="max-h-[86vh] w-[920px] max-w-[94vw] overflow-hidden rounded-xl border border-border bg-card shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
          <div className="truncate text-sm font-semibold text-foreground">「{title}」{kind}(只读)</div>
          <button type="button" aria-label="关闭" className="rounded-md p-1 hover:bg-accent" onClick={onClose}>
            <X className="size-4 text-muted-foreground" />
          </button>
        </div>
        <div className="moyag-scroll overflow-auto p-4" style={{ maxHeight: "72vh" }}>
          {visible.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">
              {kind === "画布" ? "这块画布还没有内容。" : "这份快照是空画布。"}
            </p>
          ) : (
            <div
              className="relative mx-auto rounded-lg bg-muted/30"
              style={{ width: box.width * scale, height: box.height * scale }}
            >
              {visible.map((el) => {
                const media = elementMedia(el);
                const style: React.CSSProperties = {
                  position: "absolute",
                  left: (el.x - box.minX) * scale,
                  top: (el.y - box.minY) * scale,
                  width: Math.max((el.width || 200) * scale, 8),
                  height: Math.max((el.height || 150) * scale, 8),
                };
                if (media.url && media.kind === "video") {
                  return <video key={el.id} src={media.url} controls style={style} className="rounded-md bg-black object-contain" />;
                }
                if (media.url) {
                  return <img key={el.id} src={media.url} alt={media.label || el.type} style={style} className="rounded-md object-contain" />;
                }
                return (
                  <div
                    key={el.id}
                    style={style}
                    className="overflow-hidden rounded-md border border-border bg-card p-1 text-[10px] leading-tight text-foreground"
                  >
                    {el.content || media.label || el.type}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
