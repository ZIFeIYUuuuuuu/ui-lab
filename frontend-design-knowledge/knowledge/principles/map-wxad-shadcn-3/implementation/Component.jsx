import React, { useRef, useState } from "react";
import "./styles.css";

export default function Component({ avoid = false }) {
  const dlg = useRef(null),
    [open, setOpen] = useState(false),
    [r, setR] = useState(8);
  return (
    <section className="fn-lab" aria-label="编辑原语外观后检查键盘行为">
      <label>
        边角{" "}
        <input
          type="range"
          max="30"
          value={r}
          onChange={(e) => setR(+e.target.value)}
        />
      </label>
      <button onClick={() => (avoid ? setOpen(true) : dlg.current.showModal())}>
        检查对话框
      </button>
      {avoid ? (
        open && (
          <div className="fn-paper" style={{ borderRadius: r }}>
            确认排印？ <button onClick={() => setOpen(false)}>返回</button>
          </div>
        )
      ) : (
        <dialog ref={dlg} aria-label="确认排印" style={{ borderRadius: r }}>
          确认排印？ <button onClick={() => dlg.current.close()}>返回</button>
        </dialog>
      )}
    </section>
  );
}
