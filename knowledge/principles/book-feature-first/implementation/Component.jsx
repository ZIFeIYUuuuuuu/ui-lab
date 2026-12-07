import entries from "virtual:fieldnotes-catalog";
import React, { useState } from "react";
import { Autocomplete } from "@mantine/core";
import DemoTheme from "../../../shared/DemoTheme.jsx";
import "./styles.css";

export default function TaskLookup({ avoid = false }) {
  const [term, setTerm] = useState("");
  const results = entries
    .filter((e) => term && e.name.includes(term))
    .slice(0, 12);
  return (
    <DemoTheme>
      <section className="fn-lab">
        <Autocomplete
          label="查找要解决的任务"
          data={results.map((e) => e.name)}
          value={term}
          onChange={setTerm}
        />
        {avoid && <aside>工作台概览 · 类型 · 分类 · 出版记录</aside>}
        {results.map((e) => (
          <p key={e.id}>
            <a href={"/#/knowledge/" + e.id}>{e.name}</a>
          </p>
        ))}
        {term && !results.length && <p>无匹配规则，试试「抽屉」或「间距」。</p>}
      </section>
    </DemoTheme>
  );
}
