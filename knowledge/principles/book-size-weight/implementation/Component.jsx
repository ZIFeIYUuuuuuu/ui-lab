import React, { useState } from "react";
import { AutoComplete } from "antd";
const roles = { 标题: [26, 700], 正文: [16, 500], 说明: [14, 400] };
import "./styles.css";

export default function TypeRoleProof({ avoid = false }) {
  const [role, pick] = useState("标题");
  const [size, weight] = roles[role] || [14, 450];
  return (
    <section className="fn-lab">
      <label>
        文字角色
        <AutoComplete
          value={role}
          style={{ width: "100%" }}
          options={Object.keys(roles).map((value) => ({ value }))}
          onChange={pick}
          placeholder="输入或选择角色"
        />
      </label>
      <article
        className="fn-paper"
        style={{
          fontSize: avoid ? 18 : size,
          fontWeight: avoid ? 500 : weight,
        }}
      >
        印刷工艺说明
      </article>
      <output>
        {role} · {avoid ? 18 : size}px / {avoid ? 500 : weight}
      </output>
    </section>
  );
}
