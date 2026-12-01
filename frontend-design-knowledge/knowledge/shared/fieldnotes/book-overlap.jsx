import React, { useState } from "react";
export default function Specimen({ avoid = false }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div
        style={{
          height: 70,
          background: "#376c58",
          padding: 10,
          color: "white",
        }}
      >
        印刷工作室
      </div>
      <button
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        style={{
          display: "block",
          position: "relative",
          margin: avoid ? "12px auto" : "-18px auto 0",
          border: "3px solid white",
          background: "#e3eee5",
          width: "86%",
        }}
      >
        五月刊 {open ? "−" : "+"}
      </button>
      {open && <p className="fn-paper">封面 · 内页 · 装订说明</p>}
    </>
  );
}
