import React, { useState } from "react";
import { CircularRevealPanel } from "react-circular-reveal";
const panel = {
  height: 104,
  clipPath: "polygon(8% 0,92% 0,100% 50%,92% 100%,8% 100%,0 50%)",
  display: "grid",
  placeItems: "center",
  fontSize: 22,
  fontWeight: 650,
};
export default function ProofStamp({ layoutShift = false }) {
  const [voided, set] = useState(false);
  return (
    <section className="fn-lab">
      <div style={{ maxWidth: 290, height: layoutShift && voided ? 140 : 104 }}>
        <CircularRevealPanel
          speed="normal"
          contentMinWidth={0}
          reveal={voided}
          revealContent={
            <div style={{ ...panel, background: "#713e35", color: "white" }}>
              作废印本
            </div>
          }
        >
          <div style={{ ...panel, background: "#e0eadb" }}>校样合格</div>
        </CircularRevealPanel>
      </div>
      <button aria-pressed={voided} onClick={() => set(!voided)}>
        切换轮廓预览
      </button>
      <output>签发状态 · {voided ? "作废" : "已核对"}</output>
    </section>
  );
}
