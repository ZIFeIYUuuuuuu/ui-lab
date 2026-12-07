import React, { useRef, useState } from "react";
import { Command } from "cmdk";
import "./styles.css";
const groups = {
  切换主题: ["浅色", "深色"],
  分配成员: ["林舟", "陈雨"],
  导出格式: ["Markdown", "纯文本"],
};
export default function NestedPalette({ actions = groups, onExecute }) {
  const [page, set] = useState(""),
    [query, search] = useState(""),
    [status, report] = useState("");
  const input = useRef(null);
  function go(v) {
    set(v);
    search("");
    input.current?.focus();
  }
  return (
    <Command
      label="工作区命令"
      loop
      className="nested-action-palette"
      onKeyDown={(e) => {
        if (page && !query && e.key === "Backspace") {
          e.preventDefault();
          go("");
        }
      }}
    >
      <header>
        {page && (
          <button aria-label="返回" onClick={() => go("")}>
            ←
          </button>
        )}{" "}
        工作区命令 {page && " ／ " + page}
        <output role="status">{status}</output>
      </header>
      <Command.Input
        ref={input}
        autoFocus
        value={query}
        onValueChange={search}
        placeholder="搜索命令…"
        aria-label="搜索命令"
      />
      <Command.List key={page}>
        <Command.Empty>无匹配命令</Command.Empty>
        {(page ? actions[page] : Object.keys(actions)).map((v) => (
          <Command.Item
            key={v}
            value={v}
            onSelect={() => {
              if (!page) return go(v);
              onExecute?.(page, v);
              report(v);
              go("");
            }}
          >
            {v}
            <span>{page ? "↵" : "›"}</span>
          </Command.Item>
        ))}
      </Command.List>
    </Command>
  );
}
