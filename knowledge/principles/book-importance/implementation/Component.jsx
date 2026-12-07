import React, { useState } from "react";
import { Spotlight, createSpotlight } from "@mantine/spotlight";
import DemoTheme from "../../../shared/DemoTheme.jsx";
import "@mantine/spotlight/styles.css";
import "./styles.css";

export default function PrioritySpotlight({ avoid = false }) {
  const [store, controls] = React.useMemo(() => createSpotlight(), []);
  const [task, set] = useState("校对"),
    [done, save] = useState("");
  const actions = (
    task === "校对" ? ["修订稿件", "预约印厂"] : ["预约印厂", "修订稿件"]
  ).map((s, i) => ({
    id: s,
    label: s,
    description: avoid ? "工作台命令" : i ? "附属命令" : "当前首选",
    onClick: () => save(s),
  }));
  return (
    <DemoTheme>
      <section className="fn-lab">
        <select
          aria-label="当前任务"
          value={task}
          onChange={(e) => set(e.target.value)}
        >
          <option>校对</option>
          <option>交付</option>
        </select>
        <button onClick={controls.open}>搜索命令</button>
        <Spotlight
          store={store}
          actions={actions}
          shortcut={null}
          searchProps={{ placeholder: "搜索任务命令" }}
        />
        <output>{done}</output>
      </section>
    </DemoTheme>
  );
}
