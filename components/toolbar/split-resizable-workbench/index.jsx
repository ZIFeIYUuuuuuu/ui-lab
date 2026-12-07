import React, { useState, useRef, useEffect } from "react";
import { Group, Panel, Separator, useGroupRef } from "react-resizable-panels";
import "./styles.css";
const initial = { files: 30, editor: 70 };
export default function Workbench({ sidebar, children }) {
  const ref = useGroupRef(),
    frame = useRef(0),
    [layout, read] = useState(initial);
  function stop() {
    cancelAnimationFrame(frame.current);
  }
  useEffect(() => stop, []);
  function reset() {
    stop();
    const start = performance.now(),
      from = ref.current.getLayout().files;
    function step(now) {
      const t = matchMedia("(prefers-reduced-motion: reduce)").matches
          ? 1
          : Math.min(1, (now - start) / 200),
        files = 30 + (from - 30) * (1 - t) ** 3;
      ref.current.setLayout({ files, editor: 100 - files });
      if (t < 1) frame.current = requestAnimationFrame(step);
    }
    frame.current = requestAnimationFrame(step);
  }
  return (
    <section className="split-resizable-workbench">
      <header>
        文稿工作区{" "}
        <output>
          {Math.round(layout.files)}% ／ {Math.round(layout.editor)}%
        </output>
      </header>
      <Group
        groupRef={ref}
        defaultLayout={initial}
        onLayoutChange={read}
        onPointerDown={stop}
        onKeyDown={stop}
        style={{ height: 155 }}
      >
        <Panel id="files" minSize="20%">
          <article>
            <small>目录</small>
            {sidebar ?? (
              <p>
                序言
                <br />
                第一章
                <br />
                附录
              </p>
            )}
          </article>
        </Panel>
        <Separator aria-label="调整目录宽度" onDoubleClick={reset} />
        <Panel id="editor" minSize="30%">
          <article>
            {children ?? (
              <>
                <small>第一章</small>
                <h2>版式与秩序</h2>
                <p>用留白建立阅读节奏。</p>
              </>
            )}
          </article>
        </Panel>
      </Group>
    </section>
  );
}
