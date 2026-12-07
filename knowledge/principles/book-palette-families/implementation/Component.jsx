import React, { useState } from "react";
import { MultiSelect } from "@mantine/core";
import DemoTheme from "../../../shared/DemoTheme.jsx";
import "./styles.css";

export default function PaletteCatalog({ avoid = false }) {
  const [roles, set] = useState(["品牌", "警示"]);
  const families = { 中性: "#627169", 品牌: "#196e48", 警示: "#a5472d" };
  return (
    <DemoTheme>
      <section className="fn-lab">
        <MultiSelect
          searchable
          label="筛选色族"
          data={Object.keys(families)}
          value={roles}
          onChange={set}
        />
        {roles.map((r) => (
          <article
            key={r}
            style={{
              borderInlineStart: "8px solid " + families[avoid ? "品牌" : r],
              padding: 8,
            }}
          >
            {r} · {families[avoid ? "品牌" : r]}
          </article>
        ))}
      </section>
    </DemoTheme>
  );
}
