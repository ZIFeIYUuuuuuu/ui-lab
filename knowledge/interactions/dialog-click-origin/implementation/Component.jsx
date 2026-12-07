import React, { useState } from "react";
import { Modal } from "antd";
export default function OriginDialog({ fixedOrigin = false }) {
  const [source, setSource] = useState("");
  return (
    <section className="fn-lab">
      <div className="fn-row" style={{ justifyContent: "space-between" }}>
        {["左侧入口", "中间入口", "右侧入口"].map((s) => (
          <button key={s} onClick={() => setSource(s)}>
            {s}
          </button>
        ))}
      </div>
      <Modal
        title="当前项目详情"
        open={Boolean(source)}
        mousePosition={fixedOrigin ? { x: 0, y: 0 } : undefined}
        onCancel={() => setSource("")}
        onOk={() => setSource("")}
        okText="完成"
        cancelText="返回"
      >
        <p>来源 · {source}</p>
        <label>
          项目标题
          <input defaultValue="夏刊印件" />
        </label>
      </Modal>
    </section>
  );
}
