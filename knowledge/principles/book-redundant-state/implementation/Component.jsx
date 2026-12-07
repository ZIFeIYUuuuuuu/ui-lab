import React, { useState } from "react";
import { Tag, Switch } from "antd";
import "./styles.css";
const states = [
  { name: "待审", icon: "◷", color: "#555" },
  { name: "通过", icon: "✓", color: "#167347" },
  { name: "退回", icon: "!", color: "#aa3b47" },
];
export default function StatusProofTags({ avoid = false }) {
  const [status, setStatus] = useState("待审"),
    [gray, setGray] = useState(false);
  return (
    <section className="fn-lab">
      <label>
        <Switch checked={gray} onChange={setGray} /> 灰度辨识检查
      </label>
      <div style={{ filter: gray ? "grayscale(1)" : "none", marginBlock: 18 }}>
        <Tag.CheckableTagGroup
          value={status}
          onChange={(v) => v && setStatus(v)}
          options={states.map(({ name, icon, color }) => ({
            value: name,
            label: (
              <span role="img" aria-label={name}>
                <b aria-hidden="true" style={{ color }}>
                  {avoid ? "●" : icon}
                </b>{" "}
                <span aria-hidden="true">{avoid ? "状态" : name}</span>
              </span>
            ),
          }))}
        />
      </div>
      <output>业务状态：{status}</output>
    </section>
  );
}
