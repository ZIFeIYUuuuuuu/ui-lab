import React, { useState } from "react";
import { Spoiler } from "@mantine/core";
import DemoTheme from "../../../shared/DemoTheme.jsx";
import "./styles.css";

export default function QuietChapter({ avoid = false }) {
  const [open, set] = useState(false);
  return (
    <DemoTheme>
      <section className="fn-lab">
        <article
          style={{
            padding: 16,
            background:
              "repeating-linear-gradient(45deg,transparent 0 12px," +
              (avoid ? "#879e83" : "#e6ece2") +
              " 12px 14px)",
          }}
        >
          <h3>印刷步骤</h3>
          <Spoiler
            maxHeight={35}
            expanded={open}
            onExpandedChange={set}
            showLabel="显示长说明"
            hideLabel="收起说明"
          >
            <p>按照纸张方向装订。</p>
            <p>初样先确定用纸与折页方向。随后独立测量颜色、页码和版面。</p>
          </Spoiler>
        </article>
      </section>
    </DemoTheme>
  );
}
