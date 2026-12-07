import React, { useState } from "react";
import * as Group from "@radix-ui/react-toggle-group";
import "./styles.css";

export default function ToolTradeoff({ avoid = false }) {
  const [context, set] = useState("同一文档"),
    [tool, pick] = useState("校对");
  const options =
    context === "同一文档"
      ? ["校对", "标色", "标线"]
      : ["预约", "邮件", "撤销"];
  return (
    <section className="fn-lab">
      <label>
        工作条件{" "}
        <select
          value={context}
          onChange={(e) => {
            set(e.target.value);
            pick("");
          }}
        >
          <option>同一文档</option>
          <option>独立任务</option>
        </select>
      </label>
      <Group.Root
        type="single"
        value={tool}
        onValueChange={(v) => v && pick(v)}
        aria-label="工具取舍"
        style={{
          display: "flex",
          gap: avoid || context === "同一文档" ? 0 : 12,
        }}
      >
        {options.map((x) => (
          <Group.Item value={x} key={x}>
            {x}
          </Group.Item>
        ))}
      </Group.Root>
      <output>
        {tool || "选择一个操作"} · {context}
      </output>
    </section>
  );
}
