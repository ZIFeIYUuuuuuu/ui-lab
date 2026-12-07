import React, { useRef, useState } from "react";
import { Dropdown } from "antd";
const items = ["待审稿", "已签发", "需补图"].map((name) => ({
  label: name,
  key: name,
}));
import "./styles.css";

export default function EdgeLabelMenu({ avoid = false }) {
  const host = useRef(null),
    [edge, setEdge] = useState(false),
    [label, apply] = useState("待分配");
  return (
    <section className="fn-lab">
      <label>
        <input
          type="checkbox"
          checked={edge}
          onChange={(e) => setEdge(e.target.checked)}
        />
        将标签入口移到右下边缘
      </label>
      <div
        ref={host}
        style={{
          position: "relative",
          overflow: "hidden",
          border: "1px dashed #849c90",
          height: 195,
          maxWidth: 410,
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: edge ? "auto 4px 5px auto" : "5px auto auto 5px",
          }}
        >
          <Dropdown
            trigger={["click"]}
            placement="bottomLeft"
            arrow
            autoAdjustOverflow={!avoid}
            getPopupContainer={() => host.current}
            menu={{ items, onClick: ({ key }) => apply(key) }}
          >
            <button aria-haspopup="menu">添加标签</button>
          </Dropdown>
        </div>
      </div>
      <output>当前标签 · {label}</output>
    </section>
  );
}
