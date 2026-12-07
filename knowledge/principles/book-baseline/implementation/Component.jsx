import React, { useState } from "react";
import { Statistic, Select } from "antd";
import "./styles.css";

const quoted = 108500;
export default function QuoteUnitScale({ avoid = false }) {
  const [unit, setUnit] = useState("元");
  return (
    <section className="fn-lab">
      <Statistic
        title="首批装订报价"
        value={unit === "元" ? quoted : quoted / 10000}
        precision={2}
        suffix={
          <small
            style={{
              fontSize: 13,
              verticalAlign: avoid ? "middle" : "baseline",
            }}
          >
            {unit}
          </small>
        }
        styles={{
          content: { fontSize: 38, fontVariantNumeric: "tabular-nums" },
        }}
      />
      <Select
        aria-label="报价单位"
        value={unit}
        onChange={setUnit}
        options={["元", "万元"].map((v) => ({ value: v, label: v }))}
      />
      <output>当前报价单位 {unit}</output>
    </section>
  );
}
