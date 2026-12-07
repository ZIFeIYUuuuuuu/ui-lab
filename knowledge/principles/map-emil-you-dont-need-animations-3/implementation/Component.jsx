import React, { useState } from "react";
import { TabProvider, TabList, Tab, TabPanel } from "@ariakit/react";
import "./styles.css";

export default function InstantWorkspace({ avoid = false }) {
  const names = ["待处理", "已归档", "与我有关"];
  const [report, set] = useState("");
  return (
    <TabProvider>
      <TabList aria-label="工作区">
        {names.map((s) => (
          <Tab key={s}>{s}</Tab>
        ))}
      </TabList>
      {names.map((s) => (
        <TabPanel key={s}>
          <div
            ref={(el) => {
              if (avoid && el && !el.parentElement.hidden)
                el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600 });
            }}
          >
            <input
              aria-label={s + "批注"}
              onChange={(e) => set(s + " · " + e.target.value)}
            />
          </div>
        </TabPanel>
      ))}
      <output>{report}</output>
    </TabProvider>
  );
}
