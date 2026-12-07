import React, { useState, useRef } from "react";

export default function Component({ avoid = false }) {
  const [rows, setRows] = useState([]),
    [readOnly, setReadOnly] = useState(false),
    [name, setName] = useState(""),
    [query, setQuery] = useState(""),
    [error, setError] = useState(""),
    [loading, setLoading] = useState(false),
    ref = useRef(null),
    gen = useRef(0);
  const shown = rows.filter((v) => v.includes(query));
  async function load(file) {
    if (!file || readOnly) return;
    const g = ++gen.current;
    setLoading(true);
    setError("");
    try {
      const doc = JSON.parse(await file.text());
      if (
        !Array.isArray(doc) ||
        !doc.every((v) => typeof v === "string" && v.trim())
      )
        throw Error();
      if (g === gen.current) {
        setRows(doc);
        setQuery("");
      }
    } catch {
      if (g === gen.current)
        setError("无法导入，请选择包含名称数组的 JSON 文件。");
    } finally {
      if (g === gen.current) setLoading(false);
      if (ref.current) ref.current.value = "";
    }
  }
  return (
    <section
      className="fn-lab"
      aria-label="建立校样或从本地文本导入，再筛选和恢复"
    >
      <label>
        访问模式{" "}
        <select
          value={readOnly ? "read" : "edit"}
          onChange={(e) => {
            gen.current++;
            setLoading(false);
            setReadOnly(e.target.value === "read");
          }}
        >
          <option value="edit">可编辑</option>
          <option value="read">只读</option>
        </select>
      </label>
      {!readOnly && (
        <>
          <label>
            本地 JSON{" "}
            <input
              ref={ref}
              type="file"
              accept=".json"
              onChange={(e) => load(e.target.files[0])}
            />
          </label>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!readOnly && name.trim()) {
                setRows([...rows, name.trim()]);
                setError("");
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
        </>
      )}
      {rows.length > 0 && (
        <label>
          筛选{" "}
          <input value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
      )}
      <p role="status">
        {readOnly && !rows.length
          ? avoid
            ? "暂无内容"
            : "当前为只读模式，暂无可查看的校样。"
          : loading
            ? "读取中"
            : error
              ? avoid
                ? "暂无内容"
                : error
              : !rows.length
                ? avoid
                  ? "暂无内容"
                  : "尚无校样，输入名称即可创建。"
                : !shown.length
                  ? avoid
                    ? "暂无内容"
                    : "没有符合筛选的校样。"
                  : ""}
      </p>
      {query && !shown.length && !avoid && (
        <button onClick={() => setQuery("")}>清除筛选</button>
      )}
      <ul>
        {shown.map((s, i) => (
          <li key={i}>{s}</li>
        ))}
      </ul>
    </section>
  );
}
