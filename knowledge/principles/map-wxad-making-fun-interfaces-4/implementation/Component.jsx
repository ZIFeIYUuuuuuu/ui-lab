import React, { useState } from "react";
import { Popconfirm } from "antd";
export default function IssueSignoff({ avoid = false }) {
  const [title, edit] = useState("夏季刊"),
    [signed, sign] = useState("");
  return (
    <section className="fn-lab">
      <label>
        送印稿名
        <input value={title} onChange={(e) => edit(e.target.value)} />
      </label>
      <Popconfirm
        title="核对送印摘要"
        description={title + " · 确认后交付印厂"}
        okText="确认签发"
        cancelText="继续修改"
        okButtonProps={{ type: avoid ? "default" : "primary" }}
        cancelButtonProps={{ type: avoid ? "primary" : "default" }}
        onConfirm={() => sign(title)}
      >
        <button disabled={!title.trim()}>查看摘要</button>
      </Popconfirm>
      <output>{signed ? "已签发 · " + signed : "等待签发"}</output>
    </section>
  );
}
