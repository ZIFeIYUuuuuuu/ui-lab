import React, { useState } from "react";
import Stepper from "@mui/material/Stepper";
import Step from "@mui/material/Step";
import StepLabel from "@mui/material/StepLabel";
import StepContent from "@mui/material/StepContent";
export default function IssueSteps({ decorative = false }) {
  const [step, set] = useState(0),
    [title, edit] = useState("季度设计回顾");
  return (
    <section className="fn-lab">
      <Stepper orientation="vertical" activeStep={step}>
        {["编辑", "预览", "完成"].map((s, i) => (
          <Step key={s}>
            <StepLabel>{s}</StepLabel>
            <StepContent transitionDuration={decorative ? 1100 : 180}>
              {i === 0 ? (
                <label>
                  文档标题
                  <input value={title} onChange={(e) => edit(e.target.value)} />
                </label>
              ) : (
                <p>
                  {title} · {i === 1 ? "待发布" : "已发布"}
                </p>
              )}
              <button onClick={() => set((step + 1) % 3)}>
                {["预览文稿", "发布", "重新编辑"][i]}
              </button>
            </StepContent>
          </Step>
        ))}
      </Stepper>
    </section>
  );
}
