import React, { useState, useRef } from "react";
import "./styles.css";
export default function Component({ avoid = false }) {
  const dlg = useRef(null),
    [dark, setDark] = useState(false);
  return (
    <section className="fn-lab" aria-label="在两种主题下打开高程对话框">
      <label>
        <input
          type="checkbox"
          checked={dark}
          onChange={(e) => setDark(e.target.checked)}
        />
        暗色主题
      </label>
      <button onClick={() => dlg.current.showModal()}>打开校样</button>
      <dialog
        className={avoid ? "fn-level-flat" : "fn-level-modal"}
        ref={dlg}
        aria-label="查看校样"
        style={{
          background: dark ? "#26382e" : "#fff",
          color: dark ? "white" : "#1c2b20",
          border: avoid ? "none" : "1px solid #8b998c",
          borderRadius: 10,
          padding: 24,
          boxShadow: avoid
            ? "none"
            : "0 2px 4px #0d1d1555,0 18px 50px #0d1d1548",
        }}
      >
        <h3>校样详情</h3>
        <p>封面 · 第三稿</p>
        <button onClick={() => dlg.current.close()}>返回</button>
      </dialog>
    </section>
  );
}
