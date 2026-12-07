import React, { useState } from "react";
import "./styles.css";
const lines = [
  [".sheet {", ".sheet {"],
  ["  gap: 8px;", "  gap: 12px;"],
  ["  padding: 16px;", "  padding: 20px;"],
  ["}", "}"],
];
export default function DiffViewer({ rows = lines, filename = "layout.css" }) {
  const [split, setSplit] = useState(false),
    [feedback, setFeedback] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(
        rows
          .map((r) => r[1])
          .filter((s) => s != null)
          .join("\n"),
      );
      setFeedback("已复制");
    } catch {
      setFeedback("复制失败");
    }
  }
  let old = 0,
    next = 0;
  return (
    <section className="w5 diff">
      <strong>{filename}</strong>
      <nav>
        {["统一视图", "双栏视图"].map((s, i) => (
          <button
            key={s}
            aria-pressed={split === Boolean(i)}
            onClick={() => setSplit(Boolean(i))}
          >
            {s}
          </button>
        ))}
        <button onClick={copy} aria-live="polite">
          {feedback || "复制新版"}
        </button>
      </nav>
      {rows.map(([a, b], i) => {
        const left = a != null ? ++old : "",
          right = b != null ? ++next : "";
        function cell(n, m, text, type) {
          return (
            <div className={type}>
              <small>
                {n} {m}
              </small>
              <code>
                {type === "del" ? "− " : type === "add" ? "+ " : "  "}
                {text}
              </code>
            </div>
          );
        }
        return (
          <section key={i} className={split ? "pair" : ""}>
            {split ? (
              <>
                {cell(left, "", a, a !== b && a != null ? "del" : "")}
                {cell(right, "", b, a !== b && b != null ? "add" : "")}
              </>
            ) : a === b ? (
              cell(left, right, a, "")
            ) : (
              <>
                {a != null && cell(left, "", a, "del")}
                {b != null && cell("", right, b, "add")}
              </>
            )}
          </section>
        );
      })}
    </section>
  );
}
