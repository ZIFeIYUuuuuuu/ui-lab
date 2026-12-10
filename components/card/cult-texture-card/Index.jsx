import React, { useState } from "react";
import { Layers } from "lucide-react";

export default function Demo() {
  const [ready, setReady] = useState(false);
  return (
    <section className="w-64 rounded-[22px] border border-neutral-300 bg-gradient-to-b from-neutral-100 to-white p-1.5 shadow-md">
      <div
        className="rounded-2xl border border-white p-4 shadow-[inset_0_1px_1px_white,0_0_0_1px_#ddd]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(135deg,#fafafa 0 2px,#f5f5f5 3px)",
        }}
      >
        <Layers size={22} className="mb-3 text-slate-500" />
        <b>交付清单</b>
        <p className="mt-1 text-xs text-slate-500">设计文件与导出资源</p>
        <button
          className="mt-4 rounded-lg border border-neutral-300 bg-white px-3 py-1 text-sm shadow-sm"
          aria-pressed={ready}
          onClick={() => setReady(!ready)}
        >
          {ready ? "已确认 ✓" : "标记为已确认"}
        </button>
      </div>
    </section>
  );
}
