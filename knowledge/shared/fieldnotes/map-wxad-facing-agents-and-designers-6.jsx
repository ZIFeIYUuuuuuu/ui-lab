import React, { useState } from "react";
export default function Specimen({ avoid = false }) {
  const [items, setItems] = useState(["海报", "折页", "书封"]),
    [target, setTarget] = useState(avoid ? 0 : "海报"),
    [notes, setNotes] = useState({});
  const keyFor = (s, i) => (avoid ? i : s);
  return (
    <>
      <div className="fn-row">
        {items.map((s, i) => (
          <button
            key={s}
            aria-pressed={keyFor(s, i) === target}
            onClick={() => setTarget(keyFor(s, i))}
          >
            {s}
          </button>
        ))}
      </div>
      <button onClick={() => setItems([...items].reverse())}>反转顺序</button>
      <label>
        对象批注{" "}
        <input
          value={notes[target] || ""}
          onChange={(e) => setNotes({ ...notes, [target]: e.target.value })}
        />
      </label>
      <output>
        所指对象 · {items.find((s, i) => keyFor(s, i) === target)} ·{" "}
        {notes[target]}
      </output>
    </>
  );
}
