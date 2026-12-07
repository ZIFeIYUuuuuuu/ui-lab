import React, { useState, useRef } from "react";
import { Toolbar, Button } from "react-aria-components";
import "./styles.css";

export default function PrimaryChoiceAudit({ avoid = false }) {
  const [choice, set] = useState(""),
    begin = useRef(performance.now());
  return (
    <section className="fn-lab">
      <p>当前任务：把校样交付工坊。请选择操作。</p>
      <Toolbar aria-label="交付命令">
        {["导出明细", "交付印本", "存草稿"].map((s, i) => (
          <Button
            key={s}
            style={{
              fontWeight: avoid || i === 1 ? 750 : 400,
              background: avoid || i === 1 ? "#c0d9be" : "transparent",
            }}
            onPress={() =>
              set(
                (prev) =>
                  prev ||
                  s +
                    " · " +
                    Math.round(performance.now() - begin.current) +
                    " ms",
              )
            }
          >
            {s}
          </Button>
        ))}
      </Toolbar>
      <output>{choice}</output>
      <button
        onClick={() => {
          set("");
          begin.current = performance.now();
        }}
      >
        重新检查
      </button>
    </section>
  );
}
