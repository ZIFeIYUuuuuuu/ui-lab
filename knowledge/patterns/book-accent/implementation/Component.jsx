import React, { useState } from "react";
import { NavLink } from "@mantine/core";
import DemoTheme from "../../../shared/DemoTheme.jsx";
import "./styles.css";

export default function AccentNavigation({ avoid = false }) {
  const [active, set] = useState("排版");
  return (
    <DemoTheme>
      <section className="fn-lab">
        <nav aria-label="印刷章节">
          {["排版", "校色", "交付"].map((s) => (
            <NavLink
              key={s}
              active={s === active}
              label={s}
              onClick={() => set(s)}
              style={{
                borderInlineStart:
                  "3px solid " +
                  (avoid || s === active ? "#306348" : "transparent"),
              }}
            />
          ))}
        </nav>
        <output>当前章节 · {active}</output>
      </section>
    </DemoTheme>
  );
}
