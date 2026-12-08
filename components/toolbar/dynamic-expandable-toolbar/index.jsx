import React, { useState, useRef, useId } from "react";
import { motion, useReducedMotion } from "motion/react";
import "./styles.css";
const paths = [
  "M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h6v6h-6z",
  "M6 4h12v16l-6-4-6 4z",
  "M20 20l-5-5 M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0",
  "M14 5l-7 7 7 7",
];
function Icon({ i }) {
  return (
    <svg
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
    >
      <path d={paths[i]} />
    </svg>
  );
}
export default function DynamicToolbar({
  items = ["变形弹层", "动态变形工具条", "流光沿边追踪卡"],
  onSelect,
}) {
  const [open, set] = useState(false),
    [query, write] = useState(""),
    [active, select] = useState(0),
    search = useRef(null),
    reduce = useReducedMotion(),
    id = useId();
  function close() {
    set(false);
    write("");
    requestAnimationFrame(() => search.current?.focus());
  }
  const results = items.filter((x) =>
    x.toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <div className="dt-wrap">
      <motion.div
        role="group"
        aria-label="组件工具条"
        className="dt-bar"
        animate={{ width: open ? 280 : 144 }}
        initial={false}
        transition={
          reduce
            ? { duration: 0 }
            : { type: "spring", stiffness: 380, damping: 32 }
        }
        onKeyDown={(e) => {
          if (open && e.key === "Escape") close();
        }}
      >
        {open ? (
          <>
            <button aria-label="返回" onClick={close}>
              <Icon i={3} />
            </button>
            <input
              aria-label="搜索组件"
              autoFocus
              placeholder="搜索组件…"
              value={query}
              onChange={(e) => write(e.target.value)}
              aria-controls={id}
            />
          </>
        ) : (
          ["全部组件", "收藏", "搜索"].map((name, i) => (
            <button
              key={name}
              aria-label={name}
              aria-pressed={i === 2 ? undefined : i === active}
              ref={i === 2 ? search : null}
              onClick={() => {
                if (i === 2) set(true);
                else {
                  select(i);
                  onSelect?.(name);
                }
              }}
            >
              <Icon i={i} />
            </button>
          ))
        )}
      </motion.div>
      {open && query.trim() && (
        <output id={id}>{results.join(" · ") || "无匹配组件"}</output>
      )}
    </div>
  );
}
