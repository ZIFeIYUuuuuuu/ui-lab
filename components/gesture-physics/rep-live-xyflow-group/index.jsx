import React, { useState } from "react";
import { Background, ReactFlow, useNodesState } from "@xyflow/react";
import { RotateCcw, Triangle } from "lucide-react";
import "@xyflow/react/style.css";
import "../../_shared/diagram.css";
import "./style.css";

const area = { width: 300, height: 300 };
const card = { width: 64, height: 58 };
const initial = [
  { id: "box", type: "group", position: { x: 0, y: 0 }, data: {}, ...area, deletable: false },
  {
    id: "first",
    type: "piece",
    position: { x: 125, y: 100 },
    parentId: "box",
    data: { label: "Node 1" },
    ...card,
  },
  { id: "second", type: "piece", position: { x: 400, y: 100 }, data: { label: "Node 2" }, ...card },
];

function Piece({ data }) {
  return (
    <div className="group-piece">
      <Triangle size={11} />
      {data.label}
    </div>
  );
}
const types = { piece: Piece };

function absolute(node, box) {
  const offset = node.parentId ? box.position : { x: 0, y: 0 };
  return { x: node.position.x + offset.x, y: node.position.y + offset.y };
}
function contains(node, box) {
  const point = absolute(node, box);
  return (
    point.x + card.width / 2 >= box.position.x &&
    point.x + card.width / 2 <= box.position.x + area.width &&
    point.y + card.height / 2 >= box.position.y &&
    point.y + card.height / 2 <= box.position.y + area.height
  );
}
function attach(node, box, inside) {
  if (Boolean(node.parentId) === inside) return node;
  const point = absolute(node, box);
  return {
    ...node,
    parentId: inside ? box.id : undefined,
    position: inside ? { x: point.x - box.position.x, y: point.y - box.position.y } : point,
  };
}

export default function DynamicGrouping({ onGroupChange }) {
  const [nodes, setNodes, onNodesChange] = useNodesState(initial);
  const [highlight, setHighlight] = useState(false);
  const [board, setBoard] = useState(null);
  const count = nodes.filter((node) => node.parentId).length;
  function drop(event, node) {
    setHighlight(false);
    if (node.id === "box") return;
    const inside = contains(node, nodes[0]);
    setNodes((current) =>
      current.map((entry) =>
        entry.id === node.id ? attach({ ...entry, position: node.position }, current[0], inside) : entry,
      ),
    );
    if (Boolean(node.parentId) !== inside) onGroupChange?.(node.id, inside);
  }
  function reset() {
    setNodes(initial);
    setHighlight(false);
    requestAnimationFrame(() => board?.fitView({ padding: "10%" }));
  }
  return (
    <div
      className="diagram group-board"
      data-over={highlight}
      onKeyUpCapture={(event) => {
        if (!event.key.startsWith("Arrow")) return;
        const id = event.target.closest(".react-flow__node")?.dataset.id;
        const moved = nodes.find((node) => node.id === id && node.selected);
        if (moved) drop(event, moved);
      }}
    >
      <ReactFlow
        nodes={nodes}
        nodeTypes={types}
        onNodesChange={onNodesChange}
        onInit={setBoard}
        onNodeDrag={(_, node) => setHighlight(node.id !== "box" && contains(node, nodes[0]))}
        onNodeDragStop={drop}
        nodesConnectable={false}
        deleteKeyCode={null}
        fitView
        fitViewOptions={{ padding: "10%" }}
        minZoom={0.25}
      >
        <Background gap={18} size={1.3} />
      </ReactFlow>
      <button type="button" className="diagram-reset" aria-label="Reset grouping" onClick={reset}>
        <RotateCcw size={15} />
      </button>
      <output className="diagram-hint">
        {count} {count === 1 ? "node" : "nodes"} in group
      </output>
    </div>
  );
}
