import React, { useState } from "react";
import Editor from "react-simple-wysiwyg";
export default function BookEditor({ avoid = false }) {
  const [serif, setSerif] = useState(true),
    [html, edit] = useState("在正文中标注下一次付印的日期。");
  return (
    <section className="fn-lab">
      <button onClick={() => setSerif(!serif)}>切换阅读字体</button>
      <article style={{ fontFamily: serif ? "Georgia,serif" : "system-ui" }}>
        <h3>印刷室工作札记</h3>
        <Editor
          aria-label="校样正文"
          value={html}
          onChange={(event) => edit(event.target.value)}
          style={{ fontFamily: avoid ? "monospace" : "inherit", minHeight: 70 }}
        />
      </article>
    </section>
  );
}
