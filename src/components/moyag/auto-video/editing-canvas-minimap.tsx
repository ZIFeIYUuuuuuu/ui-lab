"use client";

import { MiniMap, ReactFlow, type Node, type Viewport } from "@xyflow/react";

type Point = { x: number; y: number };
type MaterialBounds = Point & { id: string; width: number; height: number };

const mapNodeTypes = { material: () => null };

export function EditingCanvasMiniMap({ materials, viewport, onViewportChange, onLocate }: {
  materials: readonly MaterialBounds[];
  viewport: Point & { scale: number };
  onViewportChange: (viewport: Viewport) => void;
  onLocate: (point: Point) => void;
}) {
  if (!materials.length) return null;

  // The workbench still renders and moves its own cards. React Flow receives
  // their bounds so its native minimap can display and navigate the same view.
  const nodes: Node[] = materials.map(({ id, x, y, width, height }) => ({
    id,
    type: "material",
    data: {},
    position: { x, y },
    width,
    height,
  }));

  return <div className="editing-canvas-minimap pointer-events-none absolute inset-0 z-[25]">
    <ReactFlow
      className="canvas-flow"
      colorMode="dark"
      nodes={nodes}
      nodeTypes={mapNodeTypes}
      viewport={{ x: viewport.x, y: viewport.y, zoom: viewport.scale }}
      onViewportChange={onViewportChange}
      minZoom={0.1}
      maxZoom={2.25}
      nodesDraggable={false}
      nodesConnectable={false}
      nodesFocusable={false}
      elementsSelectable={false}
      panOnDrag={false}
      zoomOnScroll={false}
      zoomOnPinch={false}
      zoomOnDoubleClick={false}
      panActivationKeyCode={null}
      zoomActivationKeyCode={null}
      deleteKeyCode={null}
      disableKeyboardA11y
      proOptions={{ hideAttribution: true }}
      aria-label="素材画布小地图"
    >
      <MiniMap position="bottom-left" pannable zoomable nodeStrokeWidth={2} ariaLabel="小地图" onClick={(_, point) => onLocate(point)} />
    </ReactFlow>
  </div>;
}
