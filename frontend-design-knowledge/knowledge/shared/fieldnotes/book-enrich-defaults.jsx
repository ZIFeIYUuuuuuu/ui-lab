import React, { useState } from "react";
export default function Specimen({ avoid = false }) {
  const [checks, setChecks] = useState([0]);
  return (
    <>
      <fieldset style={{ border: 0, padding: 0 }}>
        <legend>校对范围</legend>
        {["封面", "目录", "正文"].map((s, i) => (
          <label
            key={s}
            style={{
              display: "block",
              padding: 9,
              marginBlock: 5,
              borderLeft: `4px solid ${avoid || checks.includes(i) ? "#3a6955" : "transparent"}`,
              background: avoid
                ? "repeating-linear-gradient(45deg,#a7c0af 0 4px,#e3ebde 4px 8px)"
                : checks.includes(i)
                  ? "#e0eee1"
                  : "#f8faf6",
            }}
          >
            <input
              type="checkbox"
              checked={checks.includes(i)}
              style={{ accentColor: "#326247" }}
              onChange={() =>
                setChecks(
                  checks.includes(i)
                    ? checks.filter((v) => v !== i)
                    : [...checks, i],
                )
              }
            />{" "}
            {s}
          </label>
        ))}
      </fieldset>
    </>
  );
}
