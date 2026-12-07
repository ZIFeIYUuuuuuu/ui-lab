import React, { useState } from "react";
export default function Specimen({ avoid = false }) {
  const [rows, setRows] = useState([]),
    [name, setName] = useState(""),
    [query, setQuery] = useState("");
  const shown = rows.filter((v) => v.includes(query));
  return (
    <>
      {(rows.length > 0 || avoid) && (
        <label>
          筛选{" "}
          <input value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
      )}
      {!rows.length && <p>尚无校样</p>}
      {(!avoid || rows.length > 0) && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (name.trim()) {
              setRows([...rows, name.trim()]);
              setName("");
            }
          }}
        >
          <label>
            校样名称{" "}
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <button>创建校样</button>
        </form>
      )}
      <ul>
        {shown.map((r, i) => (
          <li key={i}>{r}</li>
        ))}
      </ul>
      {rows.length > 0 && !shown.length && (
        <button onClick={() => setQuery("")}>没有匹配项 · 清除筛选</button>
      )}
    </>
  );
}
