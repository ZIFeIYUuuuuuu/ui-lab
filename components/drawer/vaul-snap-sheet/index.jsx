import React, { useState, useRef } from "react";
import { Drawer } from "vaul";
const points = [0.35, 0.68, 0.95];
export default function SnapSheet({ defaultOpen = false, children }) {
  const [point, setPoint] = useState(points[1]);
  const trigger = useRef(null);
  return (
    <Drawer.Root
      defaultOpen={defaultOpen}
      snapPoints={points}
      activeSnapPoint={point}
      setActiveSnapPoint={setPoint}
    >
      <Drawer.Trigger ref={trigger}>展开目录 ↑</Drawer.Trigger>
      <Drawer.Portal>
        <Drawer.Overlay className="veil" />
        <Drawer.Content
          className="sheet panel"
          onCloseAutoFocus={(e) => {
            e.preventDefault();
            trigger.current?.focus();
          }}
        >
          <div className="grip" />
          <div className="row">
            <Drawer.Title>作品目录</Drawer.Title>
            <output>{Math.round(point * 100)}%</output>
            <Drawer.Close aria-label="关闭">×</Drawer.Close>
          </div>
          <nav aria-label="抽屉停点">
            {points.map((p) => (
              <button
                key={p}
                aria-pressed={p === point}
                onClick={() => setPoint(p)}
              >
                {Math.round(p * 100)}%
              </button>
            ))}
          </nav>
          <Drawer.Description>拖动把手调整阅读空间</Drawer.Description>
          {children}
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
