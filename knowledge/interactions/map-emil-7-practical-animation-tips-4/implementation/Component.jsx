import React, { useRef, useState } from "react";
import * as Tooltip from "@radix-ui/react-tooltip";
import "./styles.css";

export default function ToolDelayRail({ avoid = false }) {
  const arrival = useRef(0);
  const [report, setReport] = useState("依次悬停相邻工具，比较实际等待时间。");
  return (
    <section className="fn-lab">
      <Tooltip.Provider delayDuration={350} skipDelayDuration={avoid ? 0 : 160}>
        <div
          className="fn-row"
          aria-label="用软件工具观察提示延迟"
          role="group"
        >
          {["原寸", "放大", "适配"].map((label, index) => (
            <Tooltip.Root
              key={label}
              onOpenChange={(open) => {
                if (open)
                  setReport(
                    label +
                      " · 公开等待 " +
                      Math.round(performance.now() - arrival.current) +
                      " ms",
                  );
              }}
            >
              <Tooltip.Trigger asChild>
                <button
                  onPointerEnter={() => {
                    arrival.current = performance.now();
                  }}
                  onFocus={() => {
                    arrival.current = performance.now();
                  }}
                >
                  {label}
                </button>
              </Tooltip.Trigger>
              <Tooltip.Portal>
                <Tooltip.Content
                  sideOffset={6}
                  style={{
                    background: "#244638",
                    color: "white",
                    padding: "5px 9px",
                    borderRadius: 5,
                    zIndex: 210,
                  }}
                >
                  {label} · {["N", "M", "F"][index]}
                </Tooltip.Content>
              </Tooltip.Portal>
            </Tooltip.Root>
          ))}
        </div>
      </Tooltip.Provider>
      <output aria-live="polite">{report}</output>
    </section>
  );
}
