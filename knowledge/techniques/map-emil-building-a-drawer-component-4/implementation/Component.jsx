import React, { memo, useLayoutEffect, useRef, useState } from "react";
import Draggable from "react-draggable";
import entries from "virtual:fieldnotes-catalog";
function WorkList({ commits }) {
  useLayoutEffect(() => {
    commits.current++;
  });
  return (
    <ol style={{ maxHeight: 145, overflow: "auto", paddingLeft: 28 }}>
      {entries.map((row) => (
        <li key={row.id}>{row.name}</li>
      ))}
    </ol>
  );
}
const MemoWorkList = memo(WorkList);
import "./styles.css";

export default function WorkOrderTrack({ avoid = false }) {
  const panel = useRef(null),
    commits = useRef(0),
    gesture = useRef({ moves: 0, baseline: 0 });
  const [opened, open] = useState(false),
    [, update] = useState(0),
    [result, report] = useState("");
  const List = avoid ? WorkList : MemoWorkList;
  return (
    <section className="fn-lab">
      <header>
        <strong>装订工单 · {entries.length} 份校样</strong>
        <p>
          {entries
            .slice(0, 3)
            .map((row) => row.name)
            .join(" / ")}
        </p>
      </header>
      <button onClick={() => open(!opened)}>
        {opened ? "收起工单" : "打开装订工单"}
      </button>
      {opened && (
        <div
          style={{
            position: "relative",
            overflow: "hidden",
            minHeight: 178,
            border: "1px dashed #899f91",
            padding: 5,
          }}
        >
          <Draggable
            nodeRef={panel}
            axis="x"
            handle=".render-drawer-handle"
            bounds={{ left: 0, right: 100 }}
            onStart={() => {
              gesture.current = { moves: 0, baseline: commits.current };
            }}
            onDrag={() => {
              gesture.current.moves++;
              if (avoid) update((v) => v + 1);
            }}
            onStop={() =>
              report(
                gesture.current.moves +
                  " 次指针更新 · 长列表提交 " +
                  (commits.current - gesture.current.baseline) +
                  " 次",
              )
            }
          >
            <article
              ref={panel}
              style={{
                width: "calc(100% - 100px)",
                minWidth: 155,
                background: "#edf2e8",
                padding: 8,
              }}
            >
              <button className="render-drawer-handle">横拖把手</button>
              <List commits={commits} />
            </article>
          </Draggable>
        </div>
      )}
      <output>{result || "拖动工单抽屉后显示列表提交次数。"}</output>
    </section>
  );
}
