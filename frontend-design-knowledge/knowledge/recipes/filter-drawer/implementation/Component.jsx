import React, { useRef, useState } from "react";
import "./styles.css";

export default function Component({ avoid = false }) {
  const dlg = useRef(null),
    [draft, setDraft] = useState(false),
    [filtered, setFiltered] = useState(false);
  const rows = [
    ["书封", true],
    ["内页", false],
  ];
  function start() {
    setDraft(filtered);
    dlg.current.showModal();
  }
  return (
    <section className="fn-lab" aria-label="打开筛选并应用条件">
      <button onClick={start}>筛选档案</button>
      <output>
        {rows
          .filter((r) => !filtered || r[1])
          .map((r) => r[0])
          .join("、")}
      </output>
      <dialog
        ref={dlg}
        aria-label="筛选档案"
        style={{ marginRight: 0, height: "100%", maxHeight: "100%", border: 0 }}
      >
        <h3>范围</h3>
        <label>
          <input
            type="checkbox"
            checked={draft}
            onChange={(e) => {
              setDraft(e.target.checked);
              if (avoid) setFiltered(e.target.checked);
            }}
          />
          只看已校对
        </label>
        <div>
          <button onClick={() => dlg.current.close()}>取消</button>
          <button
            onClick={() => {
              setFiltered(draft);
              dlg.current.close();
            }}
          >
            应用筛选
          </button>
        </div>
      </dialog>
    </section>
  );
}
