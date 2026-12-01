import React, { useState } from "react";
import "./styles.css";
export default function Component({ avoid = false }) {
  const [name, setName] = useState(""),
    [slot, setSlot] = useState("09:00"),
    [rows, setRows] = useState([]),
    [error, setError] = useState("");
  function submit(e) {
    e.preventDefault();
    if (!name.trim()) return;
    if (!avoid && rows.some((r) => r.slot === slot)) {
      setError(slot + " 已安排校对");
      return;
    }
    setRows([...rows, { name: name.trim(), slot }]);
    setError("");
  }
  return (
    <section className="fn-lab" aria-label="安排校对时段并尝试重复预约">
      <form onSubmit={submit}>
        <label>
          校样名称{" "}
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <label>
          开始时间{" "}
          <input
            required
            type="time"
            value={slot}
            onChange={(e) => setSlot(e.target.value)}
          />
        </label>
        <button>安排校对</button>
      </form>
      <output role="status">{error}</output>
      <ul>
        {rows.map((r, i) => (
          <li key={i}>
            {r.slot} · {r.name}
          </li>
        ))}
      </ul>
    </section>
  );
}
