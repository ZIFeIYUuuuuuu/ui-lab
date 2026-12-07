import React, { useState } from "react";
import { Squash } from "hamburger-react";
import "./styles.css";

export default function ReversibleIndex({ avoid = false }) {
  const [open, setOpen] = useState(false);
  return (
    <section className="fn-lab">
      <header className="fn-row">
        <Squash
          label="反向切换"
          toggled={open}
          toggle={setOpen}
          duration={avoid ? 1.4 : 0.22}
          rounded
          size={26}
        />
        <strong>印本目录</strong>
      </header>
      {open && <nav aria-label="印本目录">校样 · 工艺 · 归档</nav>}
      <output>反向切换 · {open ? "已展开" : "已收起"}</output>
    </section>
  );
}
