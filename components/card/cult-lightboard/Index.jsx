import React, { useState, useEffect } from "react";
import { Activity } from "lucide-react";

export default function Demo() {
  const [flow, setFlow] = useState(false),
    [phase, setPhase] = useState(0),
    [marks, setMarks] = useState({});
  useEffect(() => {
    if (flow) {
      const t = setInterval(() => setPhase((p) => p + 1), 180);
      return () => clearInterval(t);
    }
  }, [flow]);
  return (
    <section className="rounded-3xl border border-slate-700 bg-slate-900 p-5">
      <div className="grid grid-cols-12 gap-1">
        {Array.from({ length: 60 }, (_, i) => {
          const on =
            marks[i] ??
            Math.round(2 + 1.7 * Math.sin(((i % 12) + phase) * 0.65)) ===
              Math.floor(i / 12);
          return (
            <button
              key={i}
              aria-label={"灯格 " + (i + 1)}
              aria-pressed={on}
              onClick={() => setMarks((m) => ({ ...m, [i]: !on }))}
              className="size-3.5 rounded-sm transition-colors"
              style={{
                background: on ? "#7dd3fc" : "#22354a",
                boxShadow: on ? "0 0 9px #38bdf899" : "none",
              }}
            />
          );
        })}
      </div>
      <button
        className="mt-4 flex items-center gap-2 text-xs text-sky-200"
        onClick={() => {
          setMarks({});
          setFlow(!flow);
        }}
      >
        <Activity size={15} />
        {flow ? "暂停流动" : "播放流动图案"}
      </button>
    </section>
  );
}
