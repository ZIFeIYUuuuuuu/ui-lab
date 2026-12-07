import React, { useState } from "react";
import { Dropzone } from "@mantine/dropzone";
import DemoTheme from "../../../shared/DemoTheme.jsx";
import "@mantine/dropzone/styles.css";
import "./styles.css";

export default function FirstMediaShelf({ avoid = false }) {
  const storage = "ui-lab-media-shelf-" + (avoid ? "avoid" : "recommended");
  const [names, set] = useState(() =>
    JSON.parse(localStorage.getItem(storage) || "[]"),
  );
  return (
    <DemoTheme>
      <section className="fn-lab">
        {!names.length && <h3>{avoid ? "没有数据" : "导入第一份文稿"}</h3>}
        <Dropzone
          onDrop={(fs) =>
            set((prev) => {
              const next = [...prev, ...fs.map((f) => f.name)];
              localStorage.setItem(storage, JSON.stringify(next));
              return next;
            })
          }
        >
          <p>{avoid ? "操作" : "投放本地文件或点击选择"}</p>
        </Dropzone>
        <ul>
          {names.map((s, i) => (
            <li key={i}>{s}</li>
          ))}
        </ul>
      </section>
    </DemoTheme>
  );
}
