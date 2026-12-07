import React, { useState } from "react";
import { ColorPicker } from "@mantine/core";
import DemoTheme from "../../../shared/DemoTheme.jsx";
import "./styles.css";

export default function NeutralTemperature({ avoid = false }) {
  const [base, set] = useState("#9e8e76");
  const hex = base.slice(1);
  const rgb = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return (
    <DemoTheme>
      <section className="fn-lab">
        <ColorPicker
          aria-label="基准中性色"
          format="hex"
          value={base}
          onChange={set}
        />
        <div style={{ display: "flex" }}>
          {[0.1, 0.3, 0.5, 0.7, 0.9].map((amount, i) => {
            const channels = rgb.map((v, j) =>
              Math.round(
                255 + (v - 255) * amount + (avoid && i % 2 && j === 2 ? 25 : 0),
              ),
            );
            return (
              <i
                key={amount}
                title={channels.join(",")}
                style={{
                  height: 48,
                  flex: 1,
                  background: "rgb(" + channels.join(",") + ")",
                }}
              />
            );
          })}
        </div>
        <output>{base}</output>
      </section>
    </DemoTheme>
  );
}
