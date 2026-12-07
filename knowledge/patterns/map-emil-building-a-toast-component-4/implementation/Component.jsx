import React, { useRef, useState } from "react";
import { notification } from "antd";
import "./styles.css";

export default function JobNoticeStack({ avoid = false }) {
  const host = useRef(null),
    next = useRef(0);
  const [count, setCount] = useState(0),
    [report, show] = useState("");
  const [api, holder] = notification.useNotification({
    stack: avoid ? false : { threshold: 1 },
    getContainer: () => host.current,
    duration: 0,
    placement: "bottomRight",
    bottom: 8,
  });
  const ids = useRef(new Set());
  function add() {
    const id = ++next.current;
    ids.current.add(id);
    setCount(ids.current.size);
    api.open({
      key: id,
      title: "交付更新 " + id,
      description: "印刷工单已入队",
      duration: 0,
      onClose: () => {
        ids.current.delete(id);
        setCount(ids.current.size);
      },
    });
  }
  return (
    <section className="fn-lab">
      <div className="fn-controls">
        <button onClick={add}>添加通知</button>
        <button
          disabled={count < 2}
          onClick={() => {
            const key = [...ids.current][Math.floor(count / 2)];
            api.destroy(key);
            ids.current.delete(key);
            setCount(ids.current.size);
          }}
        >
          移走中间项
        </button>
        <button
          onClick={() => {
            const notices = [
              ...host.current.querySelectorAll(
                ".ant-notification-notice-wrapper",
              ),
            ];
            const positions = notices.map((el) =>
              Math.round(el.getBoundingClientRect().top),
            );
            show(count + " 条 · 顶边位置 " + positions.join(" / ") + " px");
          }}
        >
          检查通知位置
        </button>
      </div>
      <div
        ref={host}
        className="stock-notices"
        style={{
          position: "relative",
          height: 170,
          overflow: "hidden",
          border: "1px solid #bdcabe",
        }}
      >
        {holder}
      </div>
      <output>{report || "悬停通知栈查看全部更新"}</output>
    </section>
  );
}
