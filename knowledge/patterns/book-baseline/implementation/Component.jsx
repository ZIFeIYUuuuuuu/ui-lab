import React, { useState } from "react";
import {
  DateField,
  DateInput,
  DateSegment,
  Label,
} from "react-aria-components";
import "./styles.css";

export default function DateBaseline({ avoid = false }) {
  const [long, set] = useState(false);
  return (
    <section className="fn-lab">
      <label>
        <input
          type="checkbox"
          checked={long}
          onChange={(e) => set(e.target.checked)}
        />
        加入长标题
      </label>
      <div
        style={{
          display: "flex",
          alignItems: avoid ? "center" : "baseline",
          flexWrap: avoid ? "nowrap" : "wrap",
          gap: 8,
        }}
      >
        <DateField>
          <Label>交付日期</Label>
          <DateInput style={{ display: "inline-flex", fontSize: 24 }}>
            {(seg) => <DateSegment segment={seg} />}
          </DateInput>
        </DateField>
        <small>
          {long ? "重新检查装订说明及工坊收件时间" : "核对付印日期"}
        </small>
      </div>
    </section>
  );
}
