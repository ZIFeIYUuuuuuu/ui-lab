import React, { useState } from "react";
import ButtonGroup from "@mui/material/ButtonGroup";
import Button from "@mui/material/Button";
import "./styles.css";

export default function DeliveryActions({ equalWeight = false }) {
  const [title, edit] = useState("季度设计回顾"),
    [preview, setPreview] = useState(false),
    [locked, lock] = useState(false),
    [saved, save] = useState("");
  return (
    <section className="fn-lab">
      <input
        aria-label="稿件标题"
        value={title}
        disabled={locked}
        onChange={(e) => edit(e.target.value)}
      />
      <ButtonGroup aria-label="交付操作">
        <Button
          variant={equalWeight ? "contained" : "text"}
          onClick={() => setPreview(!preview)}
        >
          预览
        </Button>
        <Button
          variant={equalWeight ? "contained" : "outlined"}
          disabled={locked}
          onClick={() => save(title)}
        >
          保存草稿
        </Button>
        <Button
          variant="contained"
          disabled={locked || !title.trim()}
          onClick={() => {
            save(title);
            lock(true);
          }}
        >
          交付
        </Button>
      </ButtonGroup>
      {preview && <article>{title}</article>}
      <output>
        {locked
          ? "已交付 · " + saved
          : saved
            ? "已保存 · " + saved
            : "草稿尚未发布"}
      </output>
    </section>
  );
}
