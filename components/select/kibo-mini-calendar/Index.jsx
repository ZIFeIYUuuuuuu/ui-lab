import React from "react";
import { useState } from "react";
import { motion } from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
export default function MiniCalendar() {
  const [week, setWeek] = useState(0),
    [selected, select] = useState(new Date().toDateString());
  const dates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7) + week * 7 + i);
    return d;
  });
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <header className="mb-3 flex items-center justify-between">
        <button aria-label="上一周" onClick={() => setWeek(week - 1)}>
          <ChevronLeft size={18} />
        </button>
        <strong>
          {dates[0].toLocaleDateString("zh-CN", {
            year: "numeric",
            month: "long",
          })}
        </strong>
        <button aria-label="下一周" onClick={() => setWeek(week + 1)}>
          <ChevronRight size={18} />
        </button>
      </header>
      <div className="flex gap-1">
        {dates.map((d) => {
          const active = d.toDateString() === selected;
          return (
            <button
              key={d.toDateString()}
              aria-pressed={active}
              onClick={() => select(d.toDateString())}
              className={
                "relative isolate grid w-[min(10vw,43px)] gap-1 rounded-lg py-2 " +
                (active ? "text-white" : "text-slate-700")
              }
            >
              {active && (
                <motion.span
                  layoutId="date"
                  className="absolute inset-0 -z-10 rounded-lg bg-[#1a73e8]"
                />
              )}
              <small>
                {d.toLocaleDateString("zh-CN", { weekday: "narrow" })}
              </small>
              <b>{d.getDate()}</b>
            </button>
          );
        })}
      </div>
    </section>
  );
}
