import React, { useLayoutEffect, useRef, useState } from "react";
import { Alert } from "antd";
import "./styles.css";

export default function ReflowReceipt({ avoid = false }) {
  const [round, reset] = useState(0),
    [complete, close] = useState(false),
    [reading, report] = useState("");
  const first = useRef(null),
    second = useRef(null),
    before = useRef(null),
    [height, remember] = useState(0);
  useLayoutEffect(() => {
    if (first.current) remember(first.current.offsetHeight);
  }, [round]);
  return (
    <section className="fn-lab">
      <div ref={first} style={{ minHeight: avoid ? 0 : height }}>
        <Alert
          key={round}
          type="info"
          showIcon
          title="签收回执"
          description="已收到印厂发来的样稿，请将通知标为已读。"
          closable={{
            closeIcon: <span>标为已读</span>,
            onClose: () => {
              before.current = second.current.getBoundingClientRect().top;
            },
            afterClose: () => close(true),
          }}
        />
      </div>
      <article ref={second} className="fn-paper">
        下一条 · 核对封面纸张
      </article>
      <button
        disabled={!complete}
        onClick={() =>
          report(
            "下一条纵向变化 " +
              Math.round(
                second.current.getBoundingClientRect().top - before.current,
              ) +
              " px",
          )
        }
      >
        测量下一条的位置
      </button>
      <button
        onClick={() => {
          reset((r) => r + 1);
          close(false);
          report("");
        }}
      >
        重置回执
      </button>
      <output>{reading}</output>
    </section>
  );
}
