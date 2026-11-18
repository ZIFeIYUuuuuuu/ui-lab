"use client";

/**
 * useCanvasPersistence — auto-saves canvas state with debounce.
 *
 * Usage:
 *   const { save, isDirty, lastSaved } = useCanvasPersistence(canvasId);
 *   // After any mutation:
 *   save({ elements: updatedElements });
 *
 * 不变量:pendingRef 是「还没落库的改动」的唯一真相。
 *  - 串行抽干:同一时刻至多一个在途 PUT,杜绝慢的旧快照后到覆盖新快照。
 *  - 失败不丢:PUT 失败就把这批改动留在 pendingRef、dirty 保持 true,等下次 save
 *    或关页兜底重发;绝不出现「显示已保存但改动没落库」的静默丢数据。
 *  - 不提供「立即保存」(saveNow):drain 在途时再调 drain 会立即返回(去重),
 *    await ≠ 已落库;诚实的立即保存契约得等在途批次收尾并感知其成败,复杂度
 *    撑不起零调用方。需要即刻直发的场景(关页/切视图)走 CanvasFlow 的
 *    beforeunload keepalive 全量兜底。
 */

import { useRef, useCallback, useEffect, useState } from "react";
import { authFetch } from "@/store/auth";
import type { CanvasStateData } from "./types";

const DEFAULT_DEBOUNCE_MS = 1500;

export function shouldRetryViewportConflict(
  patch: Partial<CanvasStateData>,
  alreadyRetried: boolean
): boolean {
  const keys = Object.keys(patch);
  return !alreadyRetried && keys.length > 0 && keys.every((key) => key === "viewport");
}

export function useCanvasPersistence(
  canvasId: string | null,
  debounceMs: number = DEFAULT_DEBOUNCE_MS,
  initialRevision?: string,
  onConflict?: () => void
) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingRef = useRef<Partial<CanvasStateData>>({});
  const inFlightRef = useRef(false);
  const [isDirty, setIsDirty] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [saving, setSaving] = useState(false);
  const revisionRef = useRef(initialRevision);
  const blockedRef = useRef(false);
  const onConflictRef = useRef(onConflict);
  useEffect(() => {
    onConflictRef.current = onConflict;
  }, [onConflict]);

  // 串行抽干 pendingRef:循环里每轮取走当前 pending 发一次 PUT,期间新产生的改动
  // 会并进 pendingRef 由下一轮带走。失败则原批回填(不覆盖更新的键)后跳出,dirty 保持。
  const drain = useCallback(async () => {
    if (!canvasId || inFlightRef.current || blockedRef.current) return;
    if (Object.keys(pendingRef.current).length === 0) return;

    inFlightRef.current = true;
    setSaving(true);
    try {
      let retriedViewportConflict = false;
      let retriedContentConflict = false;
      while (Object.keys(pendingRef.current).length > 0) {
        const batch = pendingRef.current;
        pendingRef.current = {};

        let ok = false;
        try {
          // state PUT 已挂写侧归属闸门,必须带 Bearer;匿名(演示池)无 token 时 authFetch 退化为裸 fetch
          const res = await authFetch(`/api/canvas/${canvasId}/state`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...batch, ...(revisionRef.current ? { revision: revisionRef.current } : {}) }),
          });
          ok = res.ok;
          if (res.status === 409) {
            const data = (await res.json().catch(() => ({}))) as { revision?: string };
            if (data.revision) revisionRef.current = data.revision;
            const viewportOnly =
              Object.keys(batch).length > 0 &&
              Object.keys(batch).every((key) => key === "viewport");
            if (viewportOnly) {
              if (data.revision && shouldRetryViewportConflict(batch, retriedViewportConflict)) {
                retriedViewportConflict = true;
                const back = pendingRef.current as Record<string, unknown>;
                for (const [k, v] of Object.entries(batch)) {
                  if (!(k in back)) back[k] = v;
                }
                continue;
              }
              // 多窗口仅同步视口不涉及内容覆盖：不弹冲突提示，也不暂停后续保存。
              break;
            }
            const back = pendingRef.current as Record<string, unknown>;
            for (const [k, v] of Object.entries(batch)) {
              if (!(k in back)) back[k] = v;
            }
            // revision 已从 409 响应体更新,不要永久阻塞保存
            // (AI 出图时 revision 会被服务端推进,客户端只需拿新 revision 重试即可)
            // 首次冲突静默重试(常见于 Agent 出图期间推进 revision 导致前台滞后);
            if (!retriedContentConflict) {
              retriedContentConflict = true;
              continue;
            }
            onConflictRef.current?.();
            break;
          }
          if (ok) {
            const data = (await res.json().catch(() => ({}))) as { revision?: string };
            if (data.revision) revisionRef.current = data.revision;
          }
        } catch {
          ok = false;
        }

        if (!ok) {
          // 落库失败:把这批放回队列,但不覆盖在途期间产生的更新的键(新值赢),等重发。
          // 刻意不加自动重试定时器:重发只挂在下一次 save 和关页 keepalive 兜底上,
          // 服务端故障时多标签页定时重试只会放大压力;代价是「失败后一直静置」的改动
          // 推迟到下次改动或关页才落库,可接受。
          const back = pendingRef.current as Record<string, unknown>;
          for (const [k, v] of Object.entries(batch)) {
            if (!(k in back)) back[k] = v;
          }
          break;
        }

        setLastSaved(new Date());
      }
      // 只有确实抽干了才算 clean;有回填(失败)时 dirty 保持,兜底通道才不会被跳过
      if (Object.keys(pendingRef.current).length === 0) setIsDirty(false);
    } finally {
      inFlightRef.current = false;
      setSaving(false);
    }
  }, [canvasId]);

  /** Debounced save — merges partial state and drains after delay. */
  const save = useCallback((patch: Partial<CanvasStateData>) => {
    if (!canvasId) return;

    Object.assign(pendingRef.current, patch);
    setIsDirty(true);

    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      void drain();
    }, debounceMs);
  }, [canvasId, debounceMs, drain]);

  return {
    save,
    isDirty,
    lastSaved,
    saving,
    getRevision: () => revisionRef.current,
  };
}
