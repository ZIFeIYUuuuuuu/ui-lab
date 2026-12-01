import React, { useState, useRef } from "react";
import "./styles.css";
export default function Component({ avoid = false }) {
  const dlg = useRef(null),
    [target, setTarget] = useState(""),
    [archived, setArchived] = useState([]);
  function show(name) {
    setTarget(name);
    dlg.current.showModal();
  }
  return (
    <section className="fn-lab" aria-label="从不同条目打开确认，再返回原条目">
      <div>
        {["五月刊", "六月刊"].map((s) => (
          <p key={s}>
            {s}{" "}
            <button disabled={archived.includes(s)} onClick={() => show(s)}>
              {archived.includes(s) ? "已归档" : "归档" + s}
            </button>
          </p>
        ))}
      </div>
      <dialog ref={dlg} aria-label="确认归档">
        <h3>{avoid ? "确认操作？" : "归档" + target + "？"}</h3>
        <button onClick={() => dlg.current.close()}>取消</button>
        <button
          onClick={() => {
            setArchived([...archived, avoid ? "五月刊" : target]);
            dlg.current.close();
          }}
        >
          确认归档
        </button>
      </dialog>
    </section>
  );
}
