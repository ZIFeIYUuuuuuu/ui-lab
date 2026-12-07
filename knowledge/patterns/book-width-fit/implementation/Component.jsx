import React, { useState } from "react";
import { ReactFlow, MiniMap, Background } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import "./styles.css";

export default function WidthOverview({ avoid = false }) {
  const [node, set] = useState("印刷说明"),
    [wide, toggle] = useState(false);
  const nodes = ["印刷说明", "交付信息"].map((s, i) => ({
    id: s,
    data: { label: s },
    position: { x: i * 200, y: i * 65 },
  }));
  return (
    <section className="fn-lab">
      <label>
        <input
          type="checkbox"
          checked={wide}
          onChange={(e) => toggle(e.target.checked)}
        />
        展开长说明
      </label>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: avoid
            ? "1fr 1fr"
            : "minmax(0,1fr) minmax(6em,32%)",
        }}
      >
        <div style={{ height: 310, minWidth: 0 }}>
          <ReactFlow nodes={nodes} fitView onNodeClick={(_, n) => set(n.id)}>
            <MiniMap
              position="top-left"
              pannable
              zoomable
              style={{ width: 80, height: 50 }}
            />
            <Background />
          </ReactFlow>
        </div>
        <aside>
          {node}
          {wide ? " · 送印前核对最后一次交付记录和版式细节" : ""}
        </aside>
      </div>
    </section>
  );
}
