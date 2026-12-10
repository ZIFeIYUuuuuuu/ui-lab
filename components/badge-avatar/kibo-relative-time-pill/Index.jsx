import React from "react";
import { useState, useEffect } from "react";
import { Clock3 } from "lucide-react";
export default function RelativeTimePill() {
  const [date] = useState(() => new Date(Date.now() - 10800000)),
    [now, setNow] = useState(Date.now),
    [hover, setHover] = useState(false),
    [pinned, pin] = useState(false);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(timer);
  }, []);
  return (
    <div
      className="relative mb-24"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <button
        aria-expanded={hover || pinned}
        onClick={() => pin(!pinned)}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            pin(false);
            setHover(false);
          }
        }}
        className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm shadow-sm"
      >
        <Clock3 size={15} color="#1a73e8" />
        {new Intl.RelativeTimeFormat("zh-CN").format(
          -Math.floor((now - date) / 3600000),
          "hour",
        )}
      </button>
      {(hover || pinned) && (
        <div className="absolute left-1/2 top-full w-64 -translate-x-1/2 pt-2">
          <div className="grid gap-2 rounded-xl border border-slate-200 bg-white p-3 shadow-md">
            {[
              ["北京", "Asia/Shanghai"],
              ["伦敦", "Europe/London"],
              ["旧金山", "America/Los_Angeles"],
            ].map(([city, timeZone]) => (
              <div key={city} className="flex justify-between text-xs">
                <b>{city}</b>
                <time className="tabular-nums text-slate-600">
                  {date.toLocaleString("zh-CN", {
                    timeZone,
                    month: "2-digit",
                    day: "2-digit",
                    hour: "2-digit",
                    minute: "2-digit",
                    second: "2-digit",
                    hour12: false,
                  })}
                </time>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
