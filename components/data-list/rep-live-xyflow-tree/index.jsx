import React, { useMemo, useState, useRef, useEffect } from "react";
import { ReactFlow, Background, Handle, Position, MiniMap } from "@xyflow/react";
import { ChevronDown, ChevronUp, Plus, RotateCcw } from "lucide-react";
import "@xyflow/react/style.css";
import "../../_shared/diagram.css";
import "./style.css";

const initial = [
  { id: 1, parent: null },
  { id: 2, parent: 1, closed: true },
  { id: 3, parent: 1, closed: true },
  { id: 4, parent: 2 },
  { id: 5, parent: 3 },
  { id: 6, parent: 3 },
  { id: 7, parent: null },
  { id: 8, parent: 7 },
  { id: 9, parent: 7 },
];
const spacing = 136;

function Branch({ data }) {
  const { id, closed, leaf, change, root } = data;
  return (
    <div className="tree-branch">
      {!root && <Handle type="target" position={Position.Top} />}
      <button
        className="tree-switch nodrag"
        disabled={leaf}
        aria-label={leaf ? "Leaf " + id : (closed ? "Expand " : "Collapse ") + id}
        aria-expanded={leaf ? undefined : !closed}
        onClick={() => change(id, "toggle")}
      >
        {leaf ? "No children" : closed ? "Expand" : "Collapse"}
        {!leaf && (closed ? <ChevronDown size={14} /> : <ChevronUp size={14} />)}
      </button>
      <button
        className="tree-add nodrag"
        aria-label={"Add child to " + id}
        onClick={() => change(id, "add")}
      >
        <Plus size={12} /> Add child
      </button>
      {!closed && !leaf && <Handle type="source" position={Position.Bottom} />}
    </div>
  );
}
const types = { branch: Branch };

function arrange(tree, change) {
  const nodes = [],
    edges = [];
  let slot = 0;
  function visit(item, depth) {
    const children = tree.filter((node) => node.parent === item.id);
    const centers = item.closed ? [] : children.map((child) => visit(child, depth + 1));
    const x = centers.length ? (centers[0] + centers.at(-1)) / 2 : slot++ * spacing;
    nodes.push({
      id: String(item.id),
      type: "branch",
      position: { x, y: depth * 140 },
      data: { ...item, change, leaf: !children.length, root: item.parent === null },
      style: { width: 110, height: 58 },
    });
    if (item.parent !== null)
      edges.push({
        id: item.parent + "-" + item.id,
        source: String(item.parent),
        target: String(item.id),
      });
    return x;
  }
  for (const root of tree.filter((item) => item.parent === null)) {
    visit(root, 0);
    slot += 0.55;
  }
  return { nodes, edges };
}

export default function GrowingTree() {
  const [tree, setTree] = useState(initial);
  const [board, setBoard] = useState(null);
  const next = useRef(10);
  const graph = useMemo(
    () =>
      arrange(tree, (id, action) => {
        const adding = action === "add";
        const item = adding ? { id: next.current++, parent: id } : null;
        setTree((current) => {
          const updated = current.map((node) =>
            node.id === id ? { ...node, closed: adding ? false : !node.closed } : node,
          );
          return adding ? [...updated, item] : updated;
        });
      }),
    [tree],
  );
  useEffect(() => {
    if (!board) return;
    const frame = requestAnimationFrame(() =>
      board.fitView({
        padding: "9%",
        duration: matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 260,
      }),
    );
    return () => cancelAnimationFrame(frame);
  }, [board, graph]);
  return (
    <div className="diagram growing-tree">
      <ReactFlow
        {...graph}
        nodeTypes={types}
        nodesDraggable={false}
        nodesConnectable={false}
        deleteKeyCode={null}
        onInit={setBoard}
        fitView
        fitViewOptions={{ padding: "9%" }}
        minZoom={0.08}
        maxZoom={2}
      >
        <Background gap={15} size={1.5} />
        <MiniMap style={{ width: 90, height: 58 }} pannable zoomable />
      </ReactFlow>
      <button aria-label="Reset tree" className="diagram-reset" onClick={() => setTree([...initial])}>
        <RotateCcw size={15} />
      </button>
      <output className="diagram-hint">
        {graph.nodes.length} visible · {tree.length} total
      </output>
    </div>
  );
}
