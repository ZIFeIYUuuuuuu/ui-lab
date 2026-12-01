import React, { useState, useRef, useId } from "react";
import "./styles.css";
export default function Component({ avoid = false }) {
  const groups = { 纸张: ["铜版纸", "再生纸"], 装订: ["线装", "骑马钉"] },
    [tab, setTab] = useState(null),
    [choice, setChoice] = useState(""),
    buttons = useRef({}),
    id = useId();
  function dismiss(e) {
    if (e.key === "Escape" && tab) {
      buttons.current[tab].focus();
      setTab(null);
    }
  }
  return (
    <section className="fn-lab" aria-label="在顶级目录间切换并选择子项">
      <nav
        onKeyDown={dismiss}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setTab(null);
        }}
      >
        <div className="fn-row">
          {Object.keys(groups).map((name) => (
            <button
              key={name}
              ref={(el) => (buttons.current[name] = el)}
              aria-expanded={tab === name}
              aria-controls={id}
              onClick={() => setTab(name)}
              onPointerEnter={() => setTab(name)}
            >
              {name}
            </button>
          ))}
        </div>
        {tab && (
          <div
            className="fn-paper"
            id={id}
            key={avoid ? tab : "shell"}
            style={{ animation: "fn-enter 180ms ease-out both" }}
          >
            {groups[tab].map((item) => (
              <button
                key={item}
                onClick={() => {
                  setChoice(item);
                  buttons.current[tab].focus();
                  setTab(null);
                }}
              >
                {item}
              </button>
            ))}
          </div>
        )}
      </nav>
      <output>{choice}</output>
    </section>
  );
}
