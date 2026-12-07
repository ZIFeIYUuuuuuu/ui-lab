import React, { useEffect, useState } from "react";
import "./styles.css";
const items = [
  ["▤", "稿件箱"],
  ["◷", "最近浏览"],
  ["☆", "已收藏"],
];
export default function Sidebar({ onNavigate }) {
  const [rail, collapse] = useState(false),
    [group, expand] = useState(true),
    [active, select] = useState(0);
  useEffect(() => {
    function key(e) {
      if (
        e.key === "[" &&
        !e.repeat &&
        !e.target.closest("input,textarea,[contenteditable=true]")
      )
        collapse((v) => !v);
    }
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, []);
  return (
    <div className="folio-shell">
      <nav aria-label="工作区" data-rail={rail}>
        <button
          aria-label="折叠侧栏"
          aria-expanded={!rail}
          onClick={() => collapse(!rail)}
        >
          <i>◧</i>
          <span>Studio Folio　 [</span>
        </button>
        <button
          aria-label="工作区分组"
          aria-expanded={group}
          onClick={() => expand(!group)}
        >
          <i>{group ? "⌄" : "›"}</i>
          <span>工作区</span>
        </button>
        {group &&
          items.map(([icon, name], i) => (
            <button
              key={name}
              aria-label={name}
              data-tip={name}
              aria-current={active === i ? "page" : undefined}
              onClick={() => {
                select(i);
                onNavigate?.(name);
              }}
            >
              <i>{icon}</i>
              <span>{name}</span>
            </button>
          ))}
      </nav>
      <article>
        <small>FOLIO　/　编辑部</small>
        <h2>{items[active][1]}</h2>
        <hr />
        <p>{["冬季刊 · 封面提案", "版式研究笔记", "纸张与印刷"][active]}</p>
      </article>
    </div>
  );
}
