import React, { useState } from "react";
export default function Specimen({ avoid = false }) {
  const [role, setRole] = useState("中性"),
    palette = {
      中性: ["#edf1ec", "#87968a", "#29382c"],
      主色: ["#dceee5", "#539471", "#194831"],
      错误: ["#fae8e5", "#c07567", "#782e25"],
    };
  const colors = avoid
    ? [palette[role][0], palette["错误"][1], palette["主色"][2]]
    : palette[role];
  return (
    <>
      <label>
        角色{" "}
        <select value={role} onChange={(e) => setRole(e.target.value)}>
          {Object.keys(palette).map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </label>
      <div className="fn-row">
        {colors.map((c) => (
          <span
            key={c}
            title={c}
            style={{ background: c, height: 28, width: 40 }}
          />
        ))}
      </div>
      <p
        style={{
          color: colors[2],
          background: colors[0],
          border: "2px solid " + colors[1],
          padding: 12,
        }}
      >
        {role === "错误"
          ? "错误 · 请填写印量"
          : role === "主色"
            ? "主操作 · 发布校样"
            : "辅助 · 最后编辑于周五"}
      </p>
    </>
  );
}
