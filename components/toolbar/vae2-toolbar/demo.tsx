import React from "react";
import { Toolbar } from "./index";
import { ReactFlow } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
const types = {};
export default function Demo() {
  const [value, setValue] = React.useState("");
  return (
    <div style={{ height: 200 }}>
      <ReactFlow
        nodes={[
          {
            id: "node",
            position: { x: 100, y: 52 },
            data: { label: value || "Draft" },
          },
        ]}
        nodeTypes={types}
        nodesDraggable={false}
        panOnDrag={false}
        zoomOnScroll={false}
        proOptions={{ hideAttribution: true }}
      >
        <Toolbar nodeId="node" isVisible>
          <button onClick={() => setValue("Draft")}>Draft</button>
          <button onClick={() => setValue("Ready")}>Ready</button>
        </Toolbar>
      </ReactFlow>
    </div>
  );
}
