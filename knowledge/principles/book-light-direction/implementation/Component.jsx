import React, { useState } from "react";
import { Radio, Group } from "@mantine/core";
import DemoTheme from "../../../shared/DemoTheme.jsx";
import "./styles.css";
export default function ReliefLightChoice({ avoid = false }) {
  const [side, setSide] = useState("左上");
  const x = side === "左上" ? 4 : -4;
  return (
    <DemoTheme>
      <section className="fn-lab">
        <Radio.Group label="选择环境光方向" value={side} onChange={setSide}>
          <Group gap="sm">
            {["左上", "右上"].map((s) => (
              <Radio.Card
                key={s}
                value={s}
                aria-label={s}
                style={{ padding: 12, flex: 1 }}
              >
                <Group gap="xs">
                  <Radio.Indicator />
                  <span>
                    {s === "左上" ? "↘" : "↙"} {s}
                  </span>
                </Group>
              </Radio.Card>
            ))}
          </Group>
        </Radio.Group>
        <div className="fn-row" style={{ margin: "18px 4px" }}>
          {["凸起印记", "凹入印记"].map((s, i) => (
            <div
              key={s}
              style={{
                padding: 15,
                background: "#edf1e9",
                boxShadow:
                  (i ? "inset " : "") +
                  (i && !avoid ? -x : x) +
                  "px " +
                  (i && !avoid ? -4 : 4) +
                  "px 8px #7c927f",
              }}
            >
              {s}
            </div>
          ))}
        </div>
        <output>当前光向 {side}</output>
      </section>
    </DemoTheme>
  );
}
