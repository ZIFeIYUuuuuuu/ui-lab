import { EditorView } from "@codemirror/view";
import React, { useState, useRef, useEffect } from "react";
import { MergeView } from "@codemirror/merge";
import "./styles.css";

export default function SourceOwnershipDiff({ avoid = false }) {
  const host = useRef(null);
  const [radius, set] = useState(6);
  useEffect(() => {
    const v = new MergeView({
      parent: host.current,
      a: { doc: ".proof { border-radius: 6px; }" },
      b: {
        doc: ".proof { border-radius: 6px; }",
        extensions: [
          EditorView.updateListener.of((update) => {
            if (update.docChanged) {
              const m = /border-radius:\s*(\d+)px/.exec(
                update.state.doc.toString(),
              );
              if (m) set(Math.min(80, +m[1]));
            }
          }),
        ],
      },
    });
    return () => v.destroy();
  }, []);
  return (
    <section className="fn-lab">
      <p>左侧为基线，编辑右侧圆角观察本地改动。</p>
      <div ref={host} />
      <article
        style={{
          border: "2px solid #637766",
          padding: 16,
          borderRadius: avoid ? 6 : radius,
        }}
      >
        交付校样 · {radius}px
      </article>
    </section>
  );
}
