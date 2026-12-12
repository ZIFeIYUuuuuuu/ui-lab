import React, { useEffect, useId, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Check, ChevronDown, FileJson, RotateCcw, ShieldAlert, TimerOff, Wrench } from "lucide-react";
import { cn } from "../../_shared/cn.js";

// The read is side-effect free. Discard late results without cancelling a shared network read.
async function readManifest(timeoutMs) {
  const deadline = performance.now() + timeoutMs;
  const timeout = new DOMException("读取超时", "TimeoutError");
  let timer;
  async function read() {
    const response = await fetch(new URL("./component.json", import.meta.url), { cache: "no-store" });
    if (!response.ok) throw new Error("HTTP " + response.status);
    const manifest = await response.json();
    if (performance.now() >= deadline) throw timeout;
    return manifest;
  }
  try {
    return await Promise.race([
      read(),
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(timeout), timeoutMs);
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}

const labels = {
  running: "执行中",
  timeout: "执行失败 · 读取超时",
  denied: "执行失败 · 权限拒绝",
  error: "执行失败",
  success: "执行成功",
};

const action =
  "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full px-3 py-2 text-[13px] hover:bg-[#e8f0fe] focus-visible:outline-[#1a73e8]";
const primary = "bg-[#1a73e8] px-4 text-white hover:bg-[#1765cc]";

export function AIToolErrorRecovery({ call, onApprove, onReject, onReset }) {
  const { status, timeoutMs, result, error } = call;
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("3000");
  const editor = useRef(null);
  const edit = useRef(null);
  const reset = useRef(null);
  const id = useId();
  const reduce = useReducedMotion();
  const running = status === "running";
  const success = status === "success";
  const Icon = success ? Check : status === "denied" ? ShieldAlert : status === "timeout" ? TimerOff : Wrench;

  useEffect(() => {
    if (editing) editor.current?.select();
  }, [editing]);

  function cancel() {
    setEditing(false);
    edit.current?.focus();
  }

  return (
    <section
      aria-label="工具调用记录"
      className="w-full max-w-[414px] space-y-3 rounded-3xl border border-[#dadce0] bg-white p-4 text-sm text-[#202124] sm:space-y-4 sm:p-6"
      onKeyDown={(event) => {
        if (editing && event.key === "Escape") cancel();
      }}
    >
      <header className="flex items-center gap-2">
        <span className="rounded-xl bg-[#e8f0fe] p-2 text-[#0b57d0]">
          <FileJson size={18} aria-hidden />
        </span>
        <h2 className="flex-1 text-base">读取组件清单</h2>
        <button
          type="button"
          ref={reset}
          aria-label="重置重播"
          title="重置重播"
          aria-disabled={running}
          onClick={() => {
            if (!running) {
              setEditing(false);
              setDraft("3000");
              onReset();
            }
          }}
          className="cursor-pointer rounded-full p-2 text-[#5f6368] hover:bg-[#e8f0fe] focus-visible:outline-[#1a73e8] aria-disabled:cursor-wait"
        >
          <RotateCcw size={16} aria-hidden />
        </button>
      </header>
      <div className="flex flex-wrap items-center justify-between gap-1 text-[13px]">
        <span role="status" className="flex items-center gap-1.5 font-medium text-[#041e49]">
          <Icon size={15} aria-hidden />
          {labels[status]}
        </span>
        <span className="text-xs tabular-nums text-[#5f6368]">时限 {timeoutMs} ms</span>
      </div>
      {success ? (
        <motion.div
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          className="rounded-xl bg-[#f8f9fa] p-3 text-[13px]"
        >
          <p className="break-words">{result.name}</p>
          <p className="mt-1 text-[#5f6368]">入口文件　{result.files.entry}</p>
        </motion.div>
      ) : (
        <>
          <div className="flex items-center justify-between gap-1 border-t border-[#dadce0] pt-2">
            <span className="font-mono text-xs text-[#5f6368]">component.json</span>
            <button
              type="button"
              ref={edit}
              aria-expanded={editing}
              aria-controls={editing ? id : undefined}
              disabled={running}
              onClick={() => setEditing(!editing)}
              className={cn(action, "text-[#0b57d0] disabled:cursor-wait")}
            >
              {editing ? "收起参数" : "编辑参数"}
              <ChevronDown size={14} aria-hidden className={editing ? "rotate-180" : ""} />
            </button>
          </div>
          {editing ? (
            <motion.form
              id={id}
              initial={reduce ? false : { y: -4, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.15 }}
              className="flex items-center gap-1.5"
              onSubmit={(event) => {
                event.preventDefault();
                setEditing(false);
                reset.current?.focus();
                onApprove(Number(draft));
              }}
            >
              <label className="flex min-w-0 flex-1 items-center gap-1 text-xs text-[#5f6368]">
                <input
                  type="number"
                  min="1"
                  max="60000"
                  required
                  aria-label="读取时限（毫秒）"
                  className="w-full min-w-0 rounded-lg border border-[#dadce0] px-2 py-2 text-sm text-[#202124] focus-visible:outline-[#1a73e8]"
                  ref={editor}
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                />
                ms
              </label>
              <button
                type="button"
                onClick={() => {
                  cancel();
                  onReject(Number(draft));
                }}
                className={action}
              >
                拒绝
              </button>
              <button type="submit" className={cn(action, primary)}>
                批准重试
              </button>
            </motion.form>
          ) : (
            <p className="text-[13px] text-[#5f6368]">
              {status === "timeout"
                ? "请调高读取时限，再批准重试。"
                : status === "denied"
                  ? "本次未读取文件。可重新检查并批准参数。"
                  : running
                    ? "正在读取本地清单…"
                    : error}
            </p>
          )}
        </>
      )}
    </section>
  );
}

export default function Demo() {
  const [call, setCall] = useState({ status: "running", timeoutMs: 0 });

  useEffect(() => {
    if (call.status !== "running") return;
    let active = true;
    readManifest(call.timeoutMs).then(
      (result) => {
        if (active) setCall({ ...call, status: "success", result });
      },
      (error) => {
        if (active)
          setCall({
            ...call,
            status: error.name === "TimeoutError" ? "timeout" : "error",
            error: error.message,
          });
      },
    );
    return () => {
      active = false;
    };
  }, [call]);

  return (
    <AIToolErrorRecovery
      call={call}
      onApprove={(timeoutMs) => setCall({ status: "running", timeoutMs })}
      onReject={(timeoutMs) => setCall({ status: "denied", timeoutMs })}
      onReset={() => setCall({ status: "running", timeoutMs: 0 })}
    />
  );
}
