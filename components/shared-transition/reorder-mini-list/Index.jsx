import React, { useState } from "react";
import { Reorder } from "motion/react";
import { GripVertical, ArrowUp } from "lucide-react";

export default function ReorderMiniList() {
  const [items, setItems] = useState(["整理素材", "绘制草图", "校对细节"]);
  function move(i) {
    const next = [...items];
    [next[i - 1], next[i]] = [next[i], next[i - 1]];
    setItems(next);
  }
  return (
    <Reorder.Group
      axis="y"
      values={items}
      onReorder={setItems}
      className="grid w-full max-w-xs gap-2"
    >
      {items.map((name, i) => (
        <Reorder.Item
          key={name}
          value={name}
          className="relative flex touch-none items-center gap-3 rounded-xl border border-[#dadce0] bg-white px-3 py-2"
        >
          <GripVertical size={16} className="cursor-grab text-[#5f6368]" />
          {name}
          <button
            disabled={!i}
            aria-label={"上移" + name}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => move(i)}
            className="ml-auto rounded-lg bg-[#e8f0fe] p-2 text-[#1a73e8] disabled:opacity-30"
          >
            <ArrowUp size={15} />
          </button>
        </Reorder.Item>
      ))}
    </Reorder.Group>
  );
}
