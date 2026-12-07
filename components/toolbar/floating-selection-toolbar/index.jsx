import React, { useEffect, useRef, useState } from "react";
import {
  useFloating,
  offset,
  flip,
  shift,
  autoUpdate,
} from "@floating-ui/react";
import "./styles.css";
export default function SelectionToolbar() {
  const paper = useRef(),
    range = useRef(),
    [open, show] = useState(false),
    [note, annotate] = useState(false),
    [msg, status] = useState("");
  const { refs, floatingStyles } = useFloating({
    placement: "top",
    middleware: [offset(7), flip(), shift({ padding: 6 })],
    whileElementsMounted: autoUpdate,
  });
  function capture() {
    const s = getSelection();
    if (
      !s.rangeCount ||
      s.isCollapsed ||
      !paper.current.contains(s.getRangeAt(0).commonAncestorContainer)
    ) {
      show(false);
      return;
    }
    const r = s.getRangeAt(0).cloneRange();
    range.current = r;
    refs.setPositionReference({
      contextElement: paper.current,
      getBoundingClientRect: () => r.getBoundingClientRect(),
    });
    show(true);
  }
  function preset() {
    const r = document.createRange();
    r.selectNodeContents(paper.current.querySelector("p"));
    getSelection().removeAllRanges();
    getSelection().addRange(r);
    capture();
  }
  useEffect(() => {
    function outside(e) {
      if (!paper.current.parentElement.contains(e.target)) {
        show(false);
        annotate(false);
      }
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, []);
  async function act(key) {
    const r = range.current;
    if (key === "批注") {
      annotate(true);
      return;
    }
    if (key === "复制") {
      try {
        await navigator.clipboard.writeText(r.toString());
        status("已复制");
      } catch {
        status("复制失败");
      }
      return;
    }
    paper.current.focus();
    getSelection().removeAllRanges();
    getSelection().addRange(r);
    document.execCommand(
      { 加粗: "bold", 斜体: "italic", 高亮: "hiliteColor" }[key],
      false,
      key === "高亮" ? "#ecdba3" : null,
    );
    capture();
  }
  return (
    <section
      className="margin-page"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          show(false);
          annotate(false);
        }
      }}
    >
      <small>MANUSCRIPT　/　校样</small>
      <h2>关于留白</h2>
      <div
        ref={paper}
        contentEditable
        suppressContentEditableWarning
        onPointerUp={capture}
        onKeyUp={(e) => {
          if (e.key !== "Escape") capture();
        }}
      >
        <p>文字之间，也需要呼吸。</p>
      </div>
      <button onClick={preset}>选择这句话 ↗</button>
      {open && (
        <div
          className="margin-tools"
          role="toolbar"
          aria-label="文字格式"
          ref={refs.setFloating}
          style={floatingStyles}
        >
          {["加粗", "斜体", "高亮", "批注", "复制"].map((k, i) => (
            <button
              key={k}
              aria-label={k}
              title={k}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => act(k)}
            >
              {["𝐁", "𝑰", "▧", "✎", "▣"][i]}
            </button>
          ))}
        </div>
      )}
      {note && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            status(
              "「" + range.current.toString() + "」　" + e.target.note.value,
            );
            annotate(false);
            show(false);
          }}
        >
          <input autoFocus required name="note" aria-label="批注内容" />
          <button>保存</button>
        </form>
      )}
      <output aria-live="polite">{msg}</output>
    </section>
  );
}
