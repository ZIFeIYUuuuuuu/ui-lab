import React, { useState } from "react";
import { Rnd } from "react-rnd";
import * as ToggleGroup from "@radix-ui/react-toggle-group";
import "./styles.css";

export default function ObjectResizer({ avoid = false }) {
  const [sizes, set] = useState([90, 84]),
    [target, pick] = useState(0),
    [old, remember] = useState(null);
  return (
    <section className="fn-lab">
      <ToggleGroup.Root
        type="single"
        aria-label="选中对象"
        value={String(target)}
        onValueChange={(next) => next && pick(Number(next))}
      >
        <ToggleGroup.Item value="0">封面</ToggleGroup.Item>
        <ToggleGroup.Item value="1">内页</ToggleGroup.Item>
      </ToggleGroup.Root>
      <div style={{ position: "relative", height: 140, overflow: "hidden" }}>
        {sizes.map((s, i) => (
          <Rnd
            key={i}
            disableDragging
            bounds="parent"
            position={{ x: i * 130, y: 12 }}
            size={{ width: s, height: 72 }}
            enableResizing={i === target ? { right: true } : false}
            onResizeStart={() => remember(sizes)}
            onResizeStop={(_, __, node) => {
              const w = node.offsetWidth;
              set(sizes.map((v, j) => (avoid || i === j ? w : v)));
            }}
            style={{
              border: "2px solid " + (target === i ? "#375d42" : "#aaa"),
            }}
          >
            {["封面", "内页"][i]} · {s}px
          </Rnd>
        ))}
      </div>
      <button
        disabled={!old}
        onClick={() => {
          set(old);
          remember(null);
        }}
      >
        撤销尺寸修改
      </button>
    </section>
  );
}
