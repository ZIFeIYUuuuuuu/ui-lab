import React, { useState } from "react";
import * as Select from "@radix-ui/react-select";
import "./styles.css";

export default function SpacingTokenSelect({ avoid = false }) {
  const [value, set] = useState("8");
  const options = avoid
    ? Array.from({ length: 29 }, (_, i) => i + 4)
    : [4, 8, 12, 20, 32];
  return (
    <section className="fn-lab">
      <Select.Root value={value} onValueChange={set}>
        <Select.Trigger aria-label="内距尺度">
          <Select.Value /> px ▾
        </Select.Trigger>
        <Select.Portal>
          <Select.Content
            style={{ background: "white", zIndex: 200, padding: 8 }}
          >
            <Select.Viewport>
              {options.map((v) => (
                <Select.Item key={v} value={String(v)}>
                  <Select.ItemText>{v}</Select.ItemText>
                </Select.Item>
              ))}
            </Select.Viewport>
          </Select.Content>
        </Select.Portal>
      </Select.Root>
      <article style={{ padding: Number(value), border: "1px solid" }}>
        压印区域
      </article>
      <output>
        {options.length} 档 · 当前 {value}px
      </output>
    </section>
  );
}
