import React, { useState } from "react";
import { Transfer } from "antd";
import "./styles.css";
const layers = [
  { key: "contact", title: "接触阴影" },
  { key: "ambient", title: "扩散阴影" },
];
export default function ShadowLayerTransfer({ avoid = false }) {
  const [applied, setApplied] = useState(["contact"]),
    [selected, setSelected] = useState([]);
  const shadows = {
    contact: "0 1px 2px #193b2755",
    ambient: avoid ? "0 2px 2px #193b2755" : "0 9px 18px #193b2744",
  };
  return (
    <section className="fn-lab">
      <Transfer
        actions={["叠加入栈", "移出图层"]}
        dataSource={layers}
        targetKeys={applied}
        selectedKeys={selected}
        onChange={setApplied}
        onSelectChange={(left, right) => setSelected([...left, ...right])}
        render={(item) => item.title}
        titles={["可用阴影", "已叠加"]}
        locale={{
          itemUnit: "层",
          itemsUnit: "层",
          selectAll: "全选",
          remove: "移除",
        }}
        styles={{ section: { width: "min(38%, 205px)", height: 146 } }}
      />
      <figure
        style={{
          margin: "19px auto",
          maxWidth: 210,
          padding: 20,
          background: "#f3efe3",
          boxShadow: applied.map((k) => shadows[k]).join(",") || "none",
        }}
      >
        松纹发行图
      </figure>
      <output>
        {applied.length} 层 ·{" "}
        {applied.map((k) => layers.find((s) => s.key === k).title).join("、")}
      </output>
    </section>
  );
}
