import React, { useState, useId, useRef, useEffect } from "react";
import { Toaster, toast } from "sonner";
import "./styles.css";

export default function StackedToast({ broken = false, duration = 5000 }) {
  const owner = useId(),
    serial = useRef(0),
    ids = useRef(new Set());
  const [updates, setUpdates] = useState([]);
  function undo(id) {
    setUpdates((rows) => rows.filter((row) => row !== id));
    setMessage(`已撤销第 ${id} 次本地操作`);
  }
  useEffect(
    () => () => {
      for (const id of ids.current) toast.dismiss(id);
    },
    [],
  );
  const [expanded, setExpanded] = useState(false),
    [message, setMessage] = useState("暂无操作"),
    [bad, setBad] = useState([]);
  function add() {
    const id = ++serial.current;
    setUpdates((rows) => [...rows, id]);
    setMessage(`已添加第 ${id} 条通知`);
    if (broken) {
      setBad((x) => [
        ...x,
        {
          id,
          text:
            id % 2
              ? "项目简报已保存"
              : "成员权限已更新。这条内容较长，可以观察动态高度对排列的影响。",
        },
      ]);
      return;
    }
    ids.current.add(owner + id);
    toast.success(`项目更新 ${id}`, {
      id: owner + id,
      toasterId: owner,
      description:
        id % 2
          ? "项目简报已保存到当前演示。"
          : "成员权限已更新。这条内容较长，可以观察动态高度对排列的影响。",
      duration,
      action: { label: "撤销", onClick: () => undo(id) },
    });
  }
  return (
    <div className="toast-demo">
      <div className="toolbar">
        <button className="primary" onClick={add}>
          添加通知
        </button>
        <button onClick={() => setExpanded((x) => !x)} aria-pressed={expanded}>
          {expanded ? "收起通知" : "展开通知"}
        </button>
        <button
          onClick={() => {
            for (const id of ids.current) toast.dismiss(id);
            ids.current.clear();
            setBad([]);
            setMessage("通知已全部清除");
          }}
        >
          清除通知
        </button>
      </div>
      <p role="status">
        {message} · 保留更新 {updates.join("、") || "无"}
      </p>
      <p>连续添加，移入通知暂停并展开；也可点击展开、Tab 聚焦，或向右拖走。</p>
      {broken ? (
        <div className="bad-toast-stack">
          {bad.map((x) => (
            <div key={x.id} className="bad-toast">
              <strong>项目更新 {x.id}</strong>
              <p>{x.text}</p>
              <button
                onClick={() => {
                  setBad((a) => a.filter((v) => v.id !== x.id));
                  undo(x.id);
                }}
              >
                撤销
              </button>
              <button
                aria-label={`关闭通知 ${x.id}`}
                onClick={() => setBad((a) => a.filter((v) => v.id !== x.id))}
              >
                关闭
              </button>
            </div>
          ))}
        </div>
      ) : (
        <Toaster
          id={owner}
          position="bottom-right"
          expand={expanded}
          visibleToasts={4}
          closeButton
          swipeDirections={["right", "left"]}
          pauseWhenPageIsHidden
          toastOptions={{ className: "knowledge-toast" }}
        />
      )}
    </div>
  );
}
