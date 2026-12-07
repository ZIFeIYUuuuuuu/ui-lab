import React, { useState } from "react";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import "./styles.css";

export default function StageTabs({ avoid = false }) {
  const [step, setStep] = useState(0);
  const labels = ["排字", "审稿", "签发"];
  return (
    <section className="fn-lab">
      <Tabs
        aria-label="印刷工序"
        value={step}
        onChange={(_, v) => setStep(v)}
        selectionFollowsFocus
        sx={
          avoid ? { "& .MuiTabs-indicator": { transition: "none" } } : undefined
        }
      >
        {labels.map((label) => (
          <Tab key={label} label={label} />
        ))}
      </Tabs>
      <output>当前步骤 · {labels[step]}</output>
    </section>
  );
}
