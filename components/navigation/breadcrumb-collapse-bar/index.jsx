import React, { useState, useRef, useEffect } from "react";
import "./styles.css";
const defaults = [
  "工作区",
  "设计团队",
  "品牌档案",
  "视觉系统",
  "字体",
  "编辑规范",
];
export default function Breadcrumb({ path = defaults, onNavigate }) {
  const [current, set] = useState(path.length - 1),
    [open, toggle] = useState(false);
  const trigger = useRef(null),
    nav = useRef(null);
  useEffect(() => {
    if (!open) return;
    nav.current.querySelector("aside button")?.focus();
    const outside = (e) => {
      if (!nav.current.contains(e.target)) toggle(false);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);
  function visit(i) {
    set(i);
    toggle(false);
    onNavigate?.(i, path[i]);
    requestAnimationFrame(() =>
      nav.current?.querySelector("[aria-current]")?.focus(),
    );
  }
  function crumb(i) {
    return (
      <button
        key={i}
        aria-current={i === current ? "page" : undefined}
        onClick={() => visit(i)}
      >
        {path[i]}
      </button>
    );
  }
  return (
    <section className="breadcrumb-collapse-bar">
      <header>文件位置</header>
      <nav
        aria-label="面包屑"
        ref={nav}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            toggle(false);
            trigger.current?.focus();
          }
        }}
      >
        {crumb(0)}
        {current > 2 && (
          <span className="anchor">
            ／{" "}
            <button
              ref={trigger}
              aria-label="中间层级"
              aria-expanded={open}
              onClick={() => toggle(!open)}
            >
              …
            </button>
            {open && (
              <aside>
                {path.slice(1, current - 1).map((v, i) => (
                  <button key={i} onClick={() => visit(i + 1)}>
                    {v}
                  </button>
                ))}
              </aside>
            )}
          </span>
        )}
        {current > 1 && <>／{crumb(current - 1)}</>}
        {current > 0 && <>／{crumb(current)}</>}
      </nav>
      <article>
        <small>当前页面</small>
        <h2>{path[current]}</h2>
        {current < path.length - 1 && (
          <button onClick={() => visit(current + 1)}>
            进入 {path[current + 1]} →
          </button>
        )}
      </article>
    </section>
  );
}
