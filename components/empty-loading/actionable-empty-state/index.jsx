import React, { useState } from "react";
import "./styles.css";
const cases = [
  [
    "首次无数据",
    "▤",
    "从第一条馆藏开始",
    "为你的第一份出版物建立记录。",
    "创建首条记录",
    "从模板创建",
  ],
  [
    "筛选无结果",
    "⌕",
    "没有匹配的出版物",
    "当前仅显示「摄影 · 未归档」的记录。",
    "清空筛选",
    "移除归档条件",
  ],
  [
    "仅只读权限",
    "▧",
    "此馆藏仅供阅读",
    "申请编辑权限后即可维护出版物。",
    "申请编辑权限",
    "浏览馆藏",
  ],
];
export default function EmptyState() {
  const [scene, select] = useState(0),
    [result, setResult] = useState("");
  const [label, icon, title, description, primary, secondary] = cases[scene];
  function act(alternate) {
    setResult(
      (alternate
        ? ["摄影集模板 · 草稿", "摄影集 · 已归档", "馆藏目录 · 只读"]
        : [
            "未命名出版物 · 草稿",
            "摄影集 · 已归档　／　建筑年鉴 · 未归档",
            "编辑权限申请 · 待审核",
          ])[scene],
    );
  }
  return (
    <section className="empty-library">
      <nav aria-label="空状态场景">
        {cases.map(([name], i) => (
          <button
            key={name}
            aria-pressed={scene === i}
            onClick={() => {
              select(i);
              setResult("");
            }}
          >
            {name}
          </button>
        ))}
      </nav>
      <div key={label + result} className="empty-body">
        <i aria-hidden="true">{result ? "✓" : icon}</i>
        <h2 role="status">{result || title}</h2>
        <p>{result ? "当前工作区已更新。" : description}</p>
        {result ? (
          <button onClick={() => setResult("")}>重置为空状态</button>
        ) : (
          <>
            <button onClick={() => act(false)}>{primary}</button>
            <button onClick={() => act(true)}>{secondary}</button>
          </>
        )}
      </div>
    </section>
  );
}
