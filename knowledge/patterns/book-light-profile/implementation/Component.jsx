import React, { useState } from "react";
import { ToggleButton } from "react-aria-components";
import "./styles.css";

export default function EmbossedPlate({ avoid = false }) {
  const [held, set] = useState(false);
  return (
    <section className="fn-lab">
      <ToggleButton
        isSelected={held}
        onChange={set}
        style={{
          boxShadow: (held && !avoid ? "inset " : "") + "2px 3px 6px #4a6454",
        }}
      >
        {held ? "解除压印" : "模拟压印"}
      </ToggleButton>
      <output>{held ? "印模保持嵌入状态" : "印模抬起"}</output>
    </section>
  );
}
