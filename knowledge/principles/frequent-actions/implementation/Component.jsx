import React, { useState, useRef, useEffect } from "react";
import { Command } from "cmdk";
import entries from "virtual:fieldnotes-catalog";
import "./styles.css";

export default function RuleCommand({ repeatedEntrance = false }) {
  const [open, setOpen] = useState(false),
    [count, setCount] = useState(0);
  function toggle(next) {
    setOpen(next);
    if (next) setCount((n) => n + 1);
  }
  const trigger = useRef(null);
  useEffect(() => {
    function key(e) {
      if (
        (e.metaKey || e.ctrlKey) &&
        e.key === "k" &&
        (trigger.current?.closest(".comparison-grid")
          ? trigger.current.parentElement.contains(document.activeElement)
          : true)
      ) {
        e.preventDefault();
        toggle(!open);
      }
    }
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [open]);
  return (
    <div>
      <button ref={trigger} onClick={() => toggle(true)}>
        打开快捷搜索
      </button>
      <output>打开次数 {count}</output>
      <Command.Dialog
        open={open}
        onOpenChange={toggle}
        label="搜索工作区"
        className={
          "modal-panel search-panel " +
          (repeatedEntrance
            ? "slow-search"
            : count > 1
              ? "instant-search"
              : "first-search")
        }
      >
        <Command.Input autoFocus placeholder="输入规则名称" />
        <Command.List style={{ maxHeight: "40vh", overflow: "auto" }}>
          <Command.Empty>没有匹配结果</Command.Empty>
          {entries.map((e) => (
            <Command.Item
              style={{ padding: 6, cursor: "pointer" }}
              key={e.id}
              value={e.name + " " + e.id}
              onSelect={() => {
                location.assign("/#/knowledge/" + e.id);
                toggle(false);
              }}
            >
              {e.name}
            </Command.Item>
          ))}
        </Command.List>
        <button onClick={() => toggle(false)}>关闭搜索</button>
      </Command.Dialog>
    </div>
  );
}
