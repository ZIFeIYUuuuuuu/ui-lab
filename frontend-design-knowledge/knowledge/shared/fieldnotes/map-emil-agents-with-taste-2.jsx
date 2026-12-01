import React, { useState } from "react";
export default function Specimen({ avoid = false }) {
  const [open, setOpen] = useState(false),
    [mode, setMode] = useState(false),
    [note, setNote] = useState(""),
    [saved, setSaved] = useState("");
  return (
    <>
      <div className="fn-row">
        <button onClick={() => setOpen(!open)}>切换详情</button>
        <button onClick={() => setMode(!mode)}>
          切换方案 {mode ? "B" : "A"}
        </button>
      </div>
      <div
        className="fn-paper"
        style={{
          opacity: open ? 1 : 0.45,
          transform: open ? "none" : "translateY(5px)",
          transition: mode ? "all 750ms ease-in" : "all 130ms ease-out",
        }}
      >
        档案 · 活字印刷
      </div>
      <label>
        {avoid ? "整体印象" : "对象、观察到的差异及复验步骤"}
        <textarea value={note} onChange={(e) => setNote(e.target.value)} />
      </label>
      <button
        disabled={!note.trim()}
        onClick={() =>
          setSaved(
            avoid
              ? note
              : `方案 ${mode ? "B" : "A"} · ${open ? "展开" : "收起"} · ${note}`,
          )
        }
      >
        留存观察
      </button>
      <output>{saved}</output>
    </>
  );
}
