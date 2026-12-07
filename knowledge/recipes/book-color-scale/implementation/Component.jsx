import React, { useState } from "react";
import { HueSlider } from "@mantine/core";
import DemoTheme from "../../../shared/DemoTheme.jsx";
import "./styles.css";

export default function ColorScalePublisher({ avoid = false }) {
  const [role, selectRole] = useState("surface"),
    [hues, setHues] = useState({ surface: 145, line: 145, ink: 145 }),
    [exported, save] = useState("");
  const tokens = Object.fromEntries(
    [
      ["surface", 92],
      ["line", 58],
      ["ink", 24],
    ].map(([key, l]) => [
      "--" + key,
      "hsl(" + hues[key] + " 40% " + (avoid ? 60 : l) + "%)",
    ]),
  );
  function publish() {
    const css =
      ":root { " +
      Object.entries(tokens)
        .map(([k, v]) => k + ": " + v + ";")
        .join(" ") +
      " }";
    const url = URL.createObjectURL(new Blob([css], { type: "text/css" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "print-palette.css";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    save(css);
  }
  return (
    <DemoTheme>
      <section>
        <label>
          编辑令牌
          <select
            value={role}
            onChange={(event) => selectRole(event.target.value)}
          >
            <option value="surface">表面</option>
            <option value="line">边线</option>
            <option value="ink">文字</option>
          </select>
        </label>
        <HueSlider
          aria-label="令牌色相"
          value={hues[role]}
          onChange={(value) =>
            setHues((previous) => ({ ...previous, [role]: value }))
          }
        />
        <article
          style={{
            ...tokens,
            color: "var(--ink)",
            background: "var(--surface)",
            border: "2px solid var(--line)",
            padding: 14,
          }}
        >
          校样颜色
        </article>
        <button onClick={publish}>导出 CSS 色阶</button>
        <output>{exported}</output>
      </section>
    </DemoTheme>
  );
}
