import React, { useState } from "react";
import Fab from "@mui/material/Fab";
import rules from "virtual:fieldnotes-catalog";
export default function RuleDownload({ avoid = false }) {
  const [count, inc] = useState(0);
  function download() {
    const blob = new Blob([JSON.stringify(rules, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "规则索引.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    inc((v) => v + 1);
  }
  return (
    <section className="fn-lab">
      <p>导出 {rules.length} 条规则索引</p>
      <Fab
        variant="extended"
        color="primary"
        onClick={download}
        sx={{ transitionDuration: avoid ? "900ms" : "120ms" }}
      >
        下载规则
      </Fab>
      <output>已激活 {count} 次</output>
    </section>
  );
}
