import React, { useState } from "react";
import * as Toolbar from "@radix-ui/react-toolbar";
import "./styles.css";

export default function PublicationToolbar({ avoid = false }) {
  const [action, setAction] = useState("尚未发布");
  return (
    <section className="fn-lab">
      <Toolbar.Root aria-label="文档操作" className="fn-row">
        {["预览", "保存", "发布文档"].map((s, i) => (
          <Toolbar.Button
            key={s}
            className={i === 2 || avoid ? "fn-primary" : undefined}
            onClick={() => setAction(s === "发布文档" ? "已发布" : s)}
          >
            {s}
          </Toolbar.Button>
        ))}
      </Toolbar.Root>
      <output>{action}</output>
    </section>
  );
}
