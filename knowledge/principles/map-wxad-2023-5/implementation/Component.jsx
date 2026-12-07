import "@xyflow/react/dist/style.css";
import React, { useState } from "react";
import { ReactFlow, Background, useNodesState, addEdge } from "@xyflow/react";
import "./styles.css";

export default function ReconstructionGraph({ fixedWidth = false }) {
  const [nodes, , change] = useNodesState([
    { id: "title", position: { x: 15, y: 10 }, data: { label: "项目标题" } },
    { id: "body", position: { x: 130, y: 85 }, data: { label: "正文" } },
    { id: "action", position: { x: 220, y: 15 }, data: { label: "主动作" } },
  ]);
  const [edges, set] = useState([]);
  return (
    <section className="fn-lab">
      <p>拖动节点重建层次，连接标题与正文、正文与动作。</p>
      <div
        style={{
          height: 240,
          width: fixedWidth ? 680 : "100%",
          maxWidth: fixedWidth ? undefined : "100%",
        }}
      >
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={change}
          onConnect={(c) => {
            if (!fixedWidth) set((e) => addEdge(c, e));
          }}
          fitView
        >
          <Background />
        </ReactFlow>
      </div>
      <output>
        {fixedWidth
          ? "只保留外观坐标"
          : edges.map((e) => e.source + " → " + e.target).join("，") ||
            "等待建立结构"}
      </output>
    </section>
  );
}
