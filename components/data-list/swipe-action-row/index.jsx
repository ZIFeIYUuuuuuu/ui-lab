import React, { useRef, useState } from "react";
const inbox = ["春季特刊校样", "摄影师来信", "周末选题提案"];
function Message({ name, starred, onAction }) {
  const drag = useRef(null),
    [offset, move] = useState(0),
    [active, track] = useState(false);
  function release(e, cancel = false) {
    if (!drag.current) return;
    const { start, base } = drag.current;
    drag.current = null;
    track(false);
    const distance = base + e.clientX - start;
    if (!cancel && distance < -195) onAction("归档");
    move(cancel ? base : distance < -48 ? -150 : 0);
  }
  return (
    <div className="message">
      <div className="actions">
        {["星标", "归档", "删除"].map((a) => (
          <button
            tabIndex={offset === -150 ? 0 : -1}
            key={a}
            onClick={() => {
              onAction(a);
              move(0);
            }}
          >
            {a}
          </button>
        ))}
      </div>
      <div
        className="line"
        style={{
          transform: `translateX(${offset}px)`,
          transition: active ? "none" : undefined,
        }}
        onPointerDown={(e) => {
          if (e.button !== 0 || e.target.closest("button")) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = { start: e.clientX, base: offset };
          track(true);
        }}
        onPointerMove={(e) => {
          if (drag.current)
            move(
              Math.max(
                -210,
                Math.min(0, drag.current.base + e.clientX - drag.current.start),
              ),
            );
        }}
        onPointerUp={release}
        onPointerCancel={(e) => release(e, true)}
      >
        <code>{starred ? "★" : "✉"}</code>
        <strong>{name}</strong>
        <button
          aria-label={"展开或收起 " + name + " 的操作"}
          aria-expanded={offset === -150}
          onClick={() => move(offset === 0 ? -150 : 0)}
        >
          ···
        </button>
      </div>
    </div>
  );
}
export default function SwipeActionRow({ initialItems = inbox }) {
  const [items, set] = useState(initialItems),
    [stars, mark] = useState([]),
    [version, reset] = useState(0);
  return (
    <section className="swipe-action-row">
      <h2>
        编辑收件箱{" "}
        <button
          onClick={() => {
            set(initialItems);
            mark([]);
            reset(version + 1);
          }}
        >
          恢复列表
        </button>
      </h2>
      {items.map((name) => (
        <Message
          key={version + name}
          name={name}
          starred={stars.includes(name)}
          onAction={(action) =>
            action === "星标"
              ? mark((old) =>
                  old.includes(name)
                    ? old.filter((n) => n !== name)
                    : [...old, name],
                )
              : set((old) => old.filter((n) => n !== name))
          }
        />
      ))}
      {!items.length && "收件箱已清空"}
    </section>
  );
}
