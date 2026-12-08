import React, { useRef, useState } from "react";
export default function CustomMorphCursor() {
  const marker = useRef(null),
    [detail, setDetail] = useState(false),
    [saved, setSaved] = useState(false);
  function follow(e) {
    const node = marker.current,
      bounds = e.currentTarget.getBoundingClientRect(),
      target = e.target.closest("button"),
      kind = target?.dataset.kind || "dot";
    if (e.pointerType !== "mouse") return;
    const box = target?.getBoundingClientRect();
    node.dataset.kind = kind;
    node.style.left =
      (kind === "ring" ? box.left + box.width / 2 : e.clientX) -
      bounds.left +
      "px";
    node.style.top =
      (kind === "ring" ? box.top + box.height / 2 : e.clientY) -
      bounds.top +
      "px";
    if (kind === "ring") {
      node.style.setProperty("--w", box.width + 8 + "px");
      node.style.setProperty("--h", box.height + 8 + "px");
    }
  }
  return (
    <section
      className="cursor-field"
      onPointerMove={follow}
      onPointerLeave={() => delete marker.current.dataset.kind}
    >
      <button
        className="cursor-sample"
        data-kind="card"
        aria-expanded={detail}
        onClick={() => setDetail(!detail)}
      >
        <small>调色板</small>
        <strong>月岩灰</strong>
        <span>{detail ? "#B5B4B0 · RGB 181 180 176" : "查看色值 ↗"}</span>
      </button>
      <button
        data-kind="ring"
        aria-pressed={saved}
        onClick={() => setSaved(!saved)}
      >
        {saved ? "已收藏" : "收藏色板"}
      </button>
      <i aria-hidden ref={marker}>
        <span>查看详情 ↗</span>
      </i>
    </section>
  );
}
