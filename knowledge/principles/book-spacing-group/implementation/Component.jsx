import React, { useState } from "react";
import { CheckboxGroup, Checkbox } from "react-aria-components";
import "./styles.css";

export default function PreferenceSpacing({ avoid = false }) {
  const [values, set] = useState([]);
  return (
    <section className="fn-lab">
      <CheckboxGroup aria-label="交付通知" value={values} onChange={set}>
        {[
          ["工坊", ["签收", "校色"]],
          ["编辑", ["校样", "送印"]],
        ].map(([s, opts]) => (
          <fieldset key={s} style={{ border: 0, marginBottom: avoid ? 2 : 20 }}>
            <legend>{s}</legend>
            {opts.map((x) => (
              <Checkbox
                value={x}
                key={x}
                style={{ display: "block", marginTop: avoid ? 14 : 3 }}
              >
                {({ isSelected }) => (isSelected ? "☑ " : "□ ") + x}
              </Checkbox>
            ))}
          </fieldset>
        ))}
      </CheckboxGroup>
      <output>{values.join("、") || "尚未订阅"}</output>
    </section>
  );
}
