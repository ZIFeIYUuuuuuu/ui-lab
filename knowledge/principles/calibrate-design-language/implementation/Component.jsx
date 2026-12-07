import React, { useState } from "react";
import { SegmentedControl, Paper, Button } from "@mantine/core";
import DemoTheme from "../../../shared/DemoTheme.jsx";
import "./styles.css";

export default function LanguageProof({ isolated = false }) {
  const storage =
    "ui-lab-design-language-" + (isolated ? "avoid" : "recommended");
  const [style, setStyle] = useState(
      () => localStorage.getItem(storage) || "编辑室",
    ),
    [saved, save] = useState(() => localStorage.getItem(storage) || "");
  const warm = style === "编辑室";
  return (
    <DemoTheme>
      <section className="fn-lab">
        <SegmentedControl
          aria-label="页面风格"
          value={style}
          onChange={setStyle}
          data={["编辑室", "工作台"]}
        />
        <Paper
          p={warm ? 24 : 12}
          radius={warm ? 18 : 4}
          withBorder
          style={{ fontFamily: warm ? "Georgia,serif" : "system-ui" }}
        >
          <h3>校样交付</h3>
          <p>检查标题、留白与按钮在同一页面里的关系。</p>
          <Button
            radius={isolated ? 0 : warm ? 14 : 3}
            onClick={() => {
              localStorage.setItem(storage, style);
              save(style);
            }}
          >
            采用当前样式
          </Button>
        </Paper>
        <output>{saved && "已采用 " + saved}</output>
      </section>
    </DemoTheme>
  );
}
