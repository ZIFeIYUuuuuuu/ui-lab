import React, { useState } from "react";
export default function Specimen({ avoid = false }) {
  const [tab, setTab] = useState(0),
    [gray, setGray] = useState(false),
    names = ["待校对", "已通过", "已归档"];
  return (
    <>
      <label>
        <input
          type="checkbox"
          checked={gray}
          onChange={(e) => setGray(e.target.checked)}
        />
        灰度查看
      </label>
      <nav
        aria-label="校样分类"
        style={{ filter: gray ? "grayscale(1)" : undefined }}
      >
        {["待校对", "已通过", "已归档"].map((name, i) => (
          <button
            key={name}
            aria-current={i === tab && !avoid ? "page" : undefined}
            style={{
              color: i === tab ? "#a13c34" : "#35673f",
              fontWeight: i === tab && !avoid ? 800 : 400,
              borderBottom:
                i === tab && !avoid
                  ? "3px solid currentColor"
                  : "3px solid transparent",
            }}
            onClick={() => setTab(i)}
          >
            {name}
          </button>
        ))}
      </nav>
      <output>{avoid ? "校样列表" : names[tab] + " · 校样列表"}</output>
    </>
  );
}
