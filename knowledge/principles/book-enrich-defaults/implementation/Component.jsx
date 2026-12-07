import React, { useState } from "react";
import * as Checkbox from "@radix-ui/react-checkbox";
import "./styles.css";

export default function ProofChecklist({ avoid = false }) {
  const [done, set] = useState(false);
  return (
    <section className="fn-lab">
      <label>
        <Checkbox.Root
          checked={done}
          onCheckedChange={(v) => set(v === true)}
          aria-label="检查纸张方向"
          style={{ width: avoid ? 15 : 30, height: avoid ? 15 : 30 }}
        >
          <Checkbox.Indicator>✓</Checkbox.Indicator>
        </Checkbox.Root>{" "}
        检查纸张方向
      </label>
      <output>{done ? "已核对方向" : "等待核对"}</output>
    </section>
  );
}
