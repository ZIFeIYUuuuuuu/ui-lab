import React, { useEffect, useRef, useState } from "react";
import { trailingCursor } from "cursor-effects";
import "./styles.css";

export default function TrailProof({ avoid = false }) {
  const area = useRef(null),
    [active, enable] = useState(true);
  useEffect(() => {
    if (!active || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const trail = trailingCursor({
      element: area.current,
      particles: avoid ? 2 : 12,
      rate: avoid ? 1 : 0.42,
    });
    return () => trail?.destroy?.();
  }, [active, avoid]);
  return (
    <section className="fn-lab">
      <div
        ref={area}
        aria-label="书写拖尾纸面"
        style={{
          position: "relative",
          overflow: "hidden",
          height: 170,
          background: "#eee9db",
          borderRadius: 12,
          padding: 16,
        }}
      >
        在纸面快速折返，观察笔尖与后续轨迹。
      </div>
      <button aria-pressed={active} onClick={() => enable(!active)}>
        {active ? "停笔" : "启用拖尾"}
      </button>
      <output>{active ? "正在追踪" : "轨迹已清除"}</output>
    </section>
  );
}
