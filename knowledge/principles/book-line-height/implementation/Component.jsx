import React, { useState } from "react";
import MDEditor from "@uiw/react-md-editor";
import "./styles.css";

export default function MarkdownLeadingProof({ avoid = false }) {
  const [value, setValue] = useState(
    "## 印刷工艺记录\n\n折页完成后复核纸张方向。长段落需要与版心宽度匹配的行距。",
  );
  const [wide, setWide] = useState(false);
  return (
    <section className="fn-lab" data-color-mode="light">
      <label>
        <input
          type="checkbox"
          checked={wide}
          onChange={(e) => setWide(e.target.checked)}
        />{" "}
        宽版试读
      </label>
      <div
        style={{
          width: wide ? "100%" : "min(100%,440px)",
          "--proof-leading": avoid ? "1" : wide ? "1.85" : "1.45",
        }}
        className="press-md-leading"
      >
        <MDEditor
          value={value}
          onChange={(v) => setValue(v ?? "")}
          preview="live"
          height={270}
          visibleDragbar={false}
          textareaProps={{ "aria-label": "Markdown 试读稿" }}
        />
      </div>
      <style>
        {".press-md-leading .wmde-markdown p{line-height:var(--proof-leading)}"}
      </style>
    </section>
  );
}
