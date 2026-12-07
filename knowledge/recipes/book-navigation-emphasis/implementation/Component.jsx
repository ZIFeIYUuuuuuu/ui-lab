import React, { useState, useEffect } from "react";
import * as Menu from "@radix-ui/react-menubar";
import "./styles.css";

export default function SectionMenubar({ avoid = false }) {
  const names = ["资料目录", "纸样记录", "版本历史"];
  const param = avoid ? "section-avoid" : "section";
  const read = () =>
    Math.max(
      0,
      Math.min(2, Number(new URLSearchParams(location.search).get(param)) || 0),
    );
  const [current, set] = useState(read);
  useEffect(() => {
    const back = () => set(read());
    window.addEventListener("popstate", back);
    return () => window.removeEventListener("popstate", back);
  }, []);
  function go(i) {
    const u = new URL(location.href);
    u.searchParams.set(param, String(i));
    history.pushState({}, "", u);
    set(i);
  }
  return (
    <section className="fn-lab">
      <Menu.Root className="fn-row">
        {names.map((s, i) => (
          <Menu.Menu key={s}>
            <Menu.Trigger
              aria-current={!avoid && i === current ? "page" : undefined}
              style={{ fontWeight: !avoid && i === current ? 750 : 400 }}
            >
              {s}
            </Menu.Trigger>
            <Menu.Portal>
              <Menu.Content
                style={{ background: "white", padding: 10, zIndex: 150 }}
              >
                <Menu.Item onSelect={() => go(i)}>进入{s}</Menu.Item>
              </Menu.Content>
            </Menu.Portal>
          </Menu.Menu>
        ))}
      </Menu.Root>
      <article>{names[current]}</article>
    </section>
  );
}
