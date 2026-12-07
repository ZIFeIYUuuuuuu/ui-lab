import React, { useState } from "react";
import CardActionArea from "@mui/material/CardActionArea";
import "./styles.css";

export default function ProofWorkCard({ avoid = false }) {
  const [open, set] = useState(false),
    [fav, mark] = useState(false);
  return (
    <article className="fn-paper">
      <CardActionArea onClick={() => set(!open)}>
        <h3>工单 · 印刷封面</h3>
        <p>{open ? "纸材 220g · 第三次校样" : "查看稿件规格"}</p>
      </CardActionArea>
      <button
        aria-pressed={fav}
        onClick={() => {
          mark(!fav);
          if (avoid) set(!open);
        }}
      >
        {fav ? "取消收藏" : "收藏工单"}
      </button>
    </article>
  );
}
