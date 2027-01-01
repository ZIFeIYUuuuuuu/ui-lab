import React, { useCallback, useMemo, useState } from "react";
import { ReactFlow, Background, BaseEdge, Handle, Position } from "@xyflow/react";
import { RotateCcw } from "lucide-react";
import { route, pathOf } from "./route";
import "@xyflow/react/style.css";
import "../../_shared/diagram.css";
import "./style.css";

const width = 96,
  height = 54;
const initial = [
  [50, 244],
  [302, 28],
  [302, 136],
  [302, 244],
  [554, 244],
].map(([x, y], index) => ({
  id: String(index + 1),
  type: "port",
  position: { x, y },
  style: { width, height },
  data: { label: "Node " + (index + 1) },
}));
const connections = [
  ["1", "2", 0],
  ["1", "3", 1],
  ["1", "4", 2],
  ["2", "5", 0],
  ["3", "5", 1],
  ["4", "5", 2],
  ["1", "5", 1],
];
const extent = [
  [0, 0],
  [700, 365],
];
function Port({ data }) {
  return (
    <div className="route-port">
      {data.label}
      {[0, 1, 2].map((index) => (
        <React.Fragment key={index}>
          <Handle
            type="target"
            position={Position.Left}
            id={"in" + index}
            style={{ top: (index + 1) * 25 + "%" }}
          />
          <Handle
            type="source"
            position={Position.Right}
            id={"out" + index}
            style={{ top: (index + 1) * 25 + "%" }}
          />
        </React.Fragment>
      ))}
    </div>
  );
}
function RoutedEdge({ sourceX, sourceY, targetX, targetY, data, id }) {
  const path = useMemo(
    () => pathOf(route({ x: sourceX, y: sourceY }, { x: targetX, y: targetY }, data.boxes)),
    [sourceX, sourceY, targetX, targetY, data],
  );
  return path ? <BaseEdge id={id} path={path} /> : null;
}
const nodeTypes = { port: Port };
const edgeTypes = { route: RoutedEdge };

function hasRoom(nodes) {
  return nodes.every((node, index) =>
    nodes
      .slice(index + 1)
      .every(
        (other) =>
          Math.abs(node.position.x - other.position.x) >= width + 38 ||
          Math.abs(node.position.y - other.position.y) >= height + 38,
      ),
  );
}

function slideAlongObstacle(previous, next) {
  if (hasRoom(next)) return next;
  const origins = new Map(previous.map((node) => [node.id, node.position]));
  for (const axis of ["y", "x"]) {
    const slide = next.map((node) => {
      const origin = origins.get(node.id);
      if (!origin || origin[axis] === node.position[axis]) return node;
      return { ...node, position: { ...node.position, [axis]: origin[axis] } };
    });
    if (hasRoom(slide)) return slide;
  }
  return previous;
}

export default function RoutedDiagram() {
  const [nodes, setNodes] = useState(initial);
  const [board, setBoard] = useState(null);
  const edges = useMemo(() => {
    const boxes = nodes.map((node) => ({ ...node.position, width, height }));
    return connections.map(([source, target, index]) => ({
      source,
      target,
      id: source + "-" + target,
      sourceHandle: "out" + index,
      targetHandle: "in" + index,
      type: "route",
      data: { boxes },
    }));
  }, [nodes]);
  const change = useCallback((changes) => {
    setNodes((previous) => slideAlongObstacle(previous, changes.applyTo(previous)));
  }, []);
  return (
    <div className="diagram routed-diagram">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={change}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        nodeExtent={extent}
        onInit={setBoard}
        fitView
        fitViewOptions={{ padding: "9%" }}
        minZoom={0.2}
        onlyRenderVisibleElements={false}
        nodesConnectable={false}
        deleteKeyCode={null}
      >
        <Background size={1.4} gap={18} />
      </ReactFlow>
      <button
        className="diagram-reset"
        aria-label="Reset routes"
        onClick={() => {
          setNodes(initial);
          requestAnimationFrame(() => board?.fitView({ padding: "9%" }));
        }}
      >
        <RotateCcw size={15} />
      </button>
      <p className="diagram-hint">Drag a node to reroute</p>
    </div>
  );
}
