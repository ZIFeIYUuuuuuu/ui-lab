import React, { useState } from "react";
import "./styles.css";

export default function Component({ avoid = false }) {
  const [name, setName] = useState("工作室五月选集"),
    [narrow, setNarrow] = useState(false),
    [note, setNote] = useState(""),
    [saved, setSaved] = useState("");
  return (
    <section className="fn-lab" aria-label="交付一份可检验的界面改稿">
      <label>
        作品标题{" "}
        <input value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      <label>
        <input
          type="checkbox"
          checked={narrow}
          onChange={(e) => setNarrow(e.target.checked)}
        />
        窄画布
      </label>
      <article className="fn-paper" style={{ maxWidth: narrow ? 135 : 320 }}>
        <h3>{name}</h3>
        <p>印刷工作室 · 作品目录</p>
      </article>
      <label>
        {avoid ? "能力自评" : "窄画布复验记录"}
        <input value={note} onChange={(e) => setNote(e.target.value)} />
      </label>
      <button
        onClick={() =>
          setSaved(
            avoid
              ? note
              : [name, narrow ? "窄画布" : "宽画布", note].join(" · "),
          )
        }
      >
        留存交付
      </button>
      <output>{saved}</output>
    </section>
  );
}
