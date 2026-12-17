import React, { useState, useRef } from "react";
import { motion, MotionConfig, animate } from "motion/react";
import "./style.css";
export default function Demo() {
  return (
    <MotionConfig reducedMotion="user">
      <Scene />
    </MotionConfig>
  );
}
function Scene() {
  const ref = useRef(null);

  const [v, change] = useState([0, 0, 0]),
    [items, save] = useState([]);
  let options = [
    ["Backlog", "Todo", "Started"],
    ["Priority", "High", "Low"],
    ["Label", "Bug", "Feature"],
  ];
  function cycle(i) {
    change(v.map((x, j) => (i === j ? (x + 1) % 3 : x)));
  }
  return (
    <main className="panel">
      <form
        onKeyDown={(e) => {
          let i = ["KeyS", "KeyP", "KeyL"].indexOf(e.code);
          if (e.altKey && i >= 0) {
            e.preventDefault();
            cycle(i);
          }
          if (e.metaKey && e.key === "Enter") {
            e.preventDefault();
            e.currentTarget.requestSubmit();
          }
        }}
        onSubmit={(e) => {
          e.preventDefault();
          save([
            {
              title: ref.current.value,
              description: e.currentTarget.elements.description.value,
              tags: v.map((x, i) => options[i][x]).join(" · "),
            },
            ...items,
          ]);
          ref.current.value = "";
          e.currentTarget.reset();
        }}
      >
        <small>◩　ENG　 ›　 New issue</small>
        <input required pattern=".*\S.*" ref={ref} placeholder="Issue title" />
        <textarea placeholder="Add description…" name="description" />
        <div>
          {options.map((a, i) => (
            <button type="button" key={i} onClick={() => cycle(i)}>
              {a[v[i]]}　{"SPL"[i]}
            </button>
          ))}
        </div>
        <footer className="row spread">
          <small>Alt + S / P / L</small>
          <button>Create issue ↵</button>
        </footer>
      </form>
      {items.slice(0, 1).map((a) => (
        <motion.p
          key={items.length}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
        >
          ✓ ENG-{items.length}　{a.title}
          <small>{a.description}</small>
          <small>{a.tags}</small>
        </motion.p>
      ))}
    </main>
  );
}
