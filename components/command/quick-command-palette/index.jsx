import React, { useState, useRef, useEffect } from "react";
import { Command } from "cmdk";
import "./styles.css";
const defaults = [
  ["画布", "放大画布", "Zoom in", "＋"],
  ["画布", "缩小画布", "Zoom out", "−"],
  ["外观", "浅色模式", "Light theme", "☼"],
  ["外观", "深色模式", "Dark theme", "◐"],
];
export default function Palette({
  inline = false,
  actions = defaults,
  onExecute,
}) {
  const dialog = useRef(null),
    input = useRef(null);
  const [query, search] = useState(""),
    [status, report] = useState("");
  function open() {
    search("");
    if (!inline) dialog.current.showModal();
    input.current.focus();
  }
  useEffect(() => {
    function key(e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        open();
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [inline]);
  const panel = (
    <Command loop label="快捷命令" className="qp-panel">
      <Command.Input
        ref={input}
        placeholder="搜索命令…"
        value={query}
        onValueChange={search}
      />
      <Command.List>
        <Command.Empty>没有匹配的命令</Command.Empty>
        {[...new Set(actions.map((a) => a[0]))].map((group) => (
          <Command.Group heading={group} key={group}>
            {actions
              .filter((a) => a[0] === group)
              .map((action) => (
                <Command.Item
                  key={action[1]}
                  value={action[1]}
                  keywords={[action[2]]}
                  onSelect={() => {
                    const result = onExecute?.(action);
                    report(result || "已选择 · " + action[1]);
                    search("");
                    dialog.current?.close();
                  }}
                >
                  <b>{action[3]}</b>
                  {action[1]}
                  <small>{action[2]}</small>
                </Command.Item>
              ))}
          </Command.Group>
        ))}
      </Command.List>
    </Command>
  );
  return (
    <div className="qp">
      {inline ? (
        panel
      ) : (
        <>
          <button className="qp-launch" onClick={open}>
            搜索工作台命令 <kbd>⌘ / Ctrl K</kbd>
          </button>
          <dialog
            aria-label="快捷命令"
            ref={dialog}
            onClick={(e) => {
              if (e.target === dialog.current) dialog.current.close();
            }}
          >
            {panel}
          </dialog>
        </>
      )}
      <output>{status}</output>
    </div>
  );
}
