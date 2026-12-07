import React, { useState, useEffect } from "react";
import { Breadcrumbs, Breadcrumb, Link } from "react-aria-components";
import "./styles.css";

export default function LocationBreadcrumb({ avoid = false }) {
  const param = avoid ? "nav-avoid" : "nav-page";
  const read = () => {
    const v = new URLSearchParams(location.search).get(param);
    return v === null ? 2 : Math.min(2, Math.max(0, Number(v) || 0));
  };
  const [level, change] = useState(read);
  function set(next) {
    const u = new URL(location.href);
    u.searchParams.set(param, String(next));
    history.pushState({}, "", u);
    change(next);
  }
  useEffect(() => {
    const back = () => change(read());
    window.addEventListener("popstate", back);
    return () => window.removeEventListener("popstate", back);
  }, [param]);
  const names = ["资料", "印刷", "封面"];
  return (
    <section className="fn-lab">
      <Breadcrumbs aria-label="当前位置">
        {names.slice(0, level + 1).map((s, i) => (
          <Breadcrumb key={s}>
            <Link
              onPress={() => set(i)}
              aria-current={!avoid && i === level ? "page" : undefined}
            >
              {s}
            </Link>
          </Breadcrumb>
        ))}
      </Breadcrumbs>
      <button disabled={level === 2} onClick={() => set(level + 1)}>
        进入下一级
      </button>
      <output>{names.slice(0, level + 1).join(" / ")}</output>
    </section>
  );
}
