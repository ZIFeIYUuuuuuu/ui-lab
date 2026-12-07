import React, { useState, useRef, useEffect } from "react";
import { Splitter, TextInput } from "@mantine/core";
import DemoTheme from "../../../shared/DemoTheme.jsx";
import "./styles.css";

export default function BoundedReadingPane({ avoid = false }) {
  const [query, set] = useState(""),
    [width, read] = useState(0);
  const track = useRef(null);
  useEffect(() => {
    const node = track.current;
    const o = new ResizeObserver(() =>
      read(Math.round(node.getBoundingClientRect().width)),
    );
    o.observe(node);
    return () => o.disconnect();
  }, []);
  return (
    <DemoTheme>
      <section className="fn-lab">
        <Splitter style={{ height: 160 }}>
          <Splitter.Pane defaultSize={65}>
            <article ref={track} style={{ maxWidth: avoid ? "none" : "36ch" }}>
              <h3>校样检索</h3>
              <TextInput
                label="工单编号"
                value={query}
                onChange={(e) => set(e.target.value)}
              />
              <output>{query === "03" ? "书脊压纹" : "请输入编号 03"}</output>
            </article>
          </Splitter.Pane>
          <Splitter.Pane defaultSize={35}>工坊记录</Splitter.Pane>
        </Splitter>
        <output>正文宽度 {width}px</output>
      </section>
    </DemoTheme>
  );
}
