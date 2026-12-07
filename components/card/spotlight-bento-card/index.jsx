import React from "react";
import "./styles.css";
export default function Spotlight() {
  function track(e) {
    for (const card of e.currentTarget.children) {
      const bounds = card.getBoundingClientRect();
      card.style.setProperty("--mx", e.clientX - bounds.left + "px");
      card.style.setProperty("--my", e.clientY - bounds.top + "px");
    }
  }
  return (
    <section aria-label="出版概览" className="spot-grid" onPointerMove={track}>
      {[
        ["▤", "馆藏出版物", "128", "Volumes"],
        ["◷", "本季度新增", "24", "Additions"],
        ["◇", "专题系列", "08", "Collections"],
      ].map(([icon, label, value, en]) => (
        <article key={en}>
          <small>
            {icon}　{label}
          </small>
          <strong>{value}</strong>
          <span>{en}</span>
        </article>
      ))}
    </section>
  );
}
