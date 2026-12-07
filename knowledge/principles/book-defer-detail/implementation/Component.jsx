import "@xyflow/react/dist/style.css";
import React from "react";
import { ReactFlow, NodeResizer, useNodesState } from "@xyflow/react";
import "./styles.css";

export default function WireframeResizer({ avoid = false }) {
  const [nodes, , change] = useNodesState(
    ["内容区", "操作区"].map((label, i) => ({
      id: String(i),
      type: "frame",
      data: { label, avoid },
      position: { x: 20 + i * 144, y: 20 },
      style: { width: 115, height: 72 },
    })),
  );
  return (
    <section style={{ height: 260 }}>
      <ReactFlow
        fitView
        nodes={nodes}
        onNodesChange={change}
        nodeTypes={frameTypes}
      />
    </section>
  );
}
const frameTypes = { frame: Wireframe };
function Wireframe({ data }) {
  return (
    <div
      style={{
        height: "100%",
        border: "1px solid #65786d",
        background: data.avoid
          ? "linear-gradient(45deg,#edc6dd,#b3dbea)"
          : "#e5e8e3",
        padding: 8,
      }}
    >
      <NodeResizer minWidth={65} minHeight={45} />
      {data.label}
    </div>
  );
}
