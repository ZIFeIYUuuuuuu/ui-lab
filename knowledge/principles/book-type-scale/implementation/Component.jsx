import React, { useState } from "react";
import { TreeSelect, Typography } from "antd";
import "./styles.css";

const sizes = { 章节标题: 28, 正文: 16, 图片说明: 12 };
export default function PressRoleTree({ avoid = false }) {
  const [role, setRole] = useState("正文");
  const tree = [
    {
      title: "版面角色",
      value: "root",
      selectable: false,
      children: Object.entries(sizes).map(([title, px]) => ({
        title: title + " · " + px + "px",
        value: title,
      })),
    },
  ];
  return (
    <section className="fn-lab">
      <TreeSelect
        aria-label="排印角色树"
        style={{ width: "min(100%,22rem)" }}
        treeDefaultExpandAll
        treeData={tree}
        value={role}
        onChange={setRole}
      />
      <Typography.Paragraph
        style={{ fontSize: avoid ? 18 : sizes[role], marginBlock: 18 }}
      >
        {role} · 印刷机将于周五开始运行
      </Typography.Paragraph>
      <output>
        当前角色 {role} · {avoid ? 18 : sizes[role]}px
      </output>
    </section>
  );
}
