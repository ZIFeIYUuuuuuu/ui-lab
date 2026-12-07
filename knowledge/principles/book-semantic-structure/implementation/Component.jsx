import React, { useState } from "react";
import { useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { RichTextEditor } from "@mantine/tiptap";
import "@mantine/tiptap/styles.css";
import DemoTheme from "../../../shared/DemoTheme.jsx";
import "./styles.css";

export default function SemanticOutline({ avoid = false }) {
  const [size, setSize] = useState(18);
  const [version, refresh] = useState(0);
  const editor = useEditor({
    extensions: [StarterKit],
    content: "<p>装订方式</p><p>用两枚订针把折页固定在书脊。</p>",
    onTransaction: () => refresh((v) => v + 1),
  });
  return (
    <DemoTheme>
      <section className="fn-lab">
        <RichTextEditor
          editor={editor}
          labels={{ h2ControlLabel: "二级标题", boldControlLabel: "加粗文字" }}
        >
          <RichTextEditor.Toolbar>
            <RichTextEditor.ControlsGroup>
              {avoid ? (
                <RichTextEditor.Control
                  aria-label="二级标题"
                  onClick={() => setSize(24)}
                >
                  H2
                </RichTextEditor.Control>
              ) : (
                <RichTextEditor.H2 />
              )}
              <RichTextEditor.Bold />
            </RichTextEditor.ControlsGroup>
          </RichTextEditor.Toolbar>
          <div
            className="outline-preview"
            style={{ "--sample-font": size + "px" }}
          >
            <RichTextEditor.Content />
          </div>
        </RichTextEditor>
        <label>
          视觉字号{" "}
          <input
            type="range"
            min="14"
            max="32"
            value={size}
            onChange={(e) => setSize(+e.target.value)}
          />
        </label>
        <output data-revision={version}>
          当前语义：{editor?.isActive("heading", { level: 2 }) ? "h2" : "p"} ·{" "}
          {size}px
        </output>
        <style>
          {".outline-preview .tiptap :is(h2,p){font-size:var(--sample-font)}"}
        </style>
      </section>
    </DemoTheme>
  );
}
