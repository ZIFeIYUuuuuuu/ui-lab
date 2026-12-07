import React, { useState } from "react";
import { FileInput } from "@mantine/core";
import DemoTheme from "../../../shared/DemoTheme.jsx";
import "./styles.css";

export default function DocumentImporter({ avoid = false }) {
  const [file, select] = useState(null);
  const [docs, set] = useState([]),
    [error, report] = useState("");
  async function load(file) {
    if (!file) return;
    const text = await file.text();
    if (!avoid && !text.trim()) {
      report("文件为空");
      return;
    }
    const id = file.name + ":" + file.size + ":" + file.lastModified;
    if (!avoid && docs.some((r) => r.id === id)) {
      report("已跳过重复文稿 " + file.name);
      return;
    }
    set((prev) =>
      !avoid && prev.some((r) => r.id === id)
        ? prev
        : [...prev, { id, name: file.name, length: text.length }],
    );
    report("已读取 " + file.name);
  }
  return (
    <DemoTheme>
      <section className="fn-lab">
        <h3>文稿收件台</h3>
        <p>校验空文稿与重复项后登记本地档案。</p>
        <FileInput
          label="待登记文稿"
          placeholder="选择文本或 JSON"
          accept="text/*,.json"
          clearable
          value={file}
          onChange={select}
        />
        <button disabled={!file} onClick={() => load(file)}>
          登记文稿
        </button>
        <ul>
          {docs.map((d, i) => (
            <li key={i}>
              {d.name} · {d.length} 字符
            </li>
          ))}
        </ul>
        <output>{error}</output>
      </section>
    </DemoTheme>
  );
}
