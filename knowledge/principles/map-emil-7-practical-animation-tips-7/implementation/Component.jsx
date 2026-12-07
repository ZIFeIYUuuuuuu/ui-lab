import React, { useRef, useState } from "react";
import Accordion from "@mui/material/Accordion";
import AccordionSummary from "@mui/material/AccordionSummary";
import AccordionDetails from "@mui/material/AccordionDetails";
import "./styles.css";

export default function ProofTiming({ avoid = false }) {
  const [mode, pick] = useState("快速浏览"),
    [time, setTime] = useState(null);
  const start = useRef(0);
  const duration = avoid ? 650 : mode === "快速浏览" ? 65 : 260;
  const done = () => setTime(Math.round(performance.now() - start.current));
  return (
    <section className="fn-lab">
      <label>
        阅读频率
        <select value={mode} onChange={(e) => pick(e.target.value)}>
          <option>快速浏览</option>
          <option>首次展开</option>
        </select>
      </label>
      <Accordion
        onChange={() => {
          start.current = performance.now();
          setTime(null);
        }}
        slotProps={{
          transition: { timeout: duration, onEntered: done, onExited: done },
        }}
      >
        <AccordionSummary>运行本次任务 · 查看校样参数</AccordionSummary>
        <AccordionDetails>纸张 220g · 铜版纸 · 对开</AccordionDetails>
      </Accordion>
      <output>{time === null ? "等待完成" : time + " ms"}</output>
    </section>
  );
}
