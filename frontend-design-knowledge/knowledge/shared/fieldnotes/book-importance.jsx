import React, { useState } from "react";
export default function Specimen({ avoid = false }) {
  const [step, setStep] = useState(false),
    [note, setNote] = useState("");
  return (
    <>
      <div className="fn-paper">
        <small
          style={{
            fontWeight: avoid ? 800 : 400,
            color: avoid ? "#172b20" : "#53665a",
          }}
        >
          {avoid ? "文件类型：校样 · 状态：编辑中" : "校样 · 编辑中"}
        </small>
        <h3
          style={{ fontSize: avoid ? 15 : 21, fontWeight: avoid ? 400 : 700 }}
        >
          {step ? "移除当前校样？" : "五月刊封面"}
        </h3>
        <div className="fn-row">
          <button
            className="fn-primary"
            onClick={() => {
              setNote(step ? "校样已移除" : "更改已保存");
              setStep(false);
            }}
          >
            {step ? "确认移除" : "保存更改"}
          </button>
          <button
            className={avoid ? "fn-primary" : ""}
            onClick={() => setStep(!step)}
          >
            {step ? "返回编辑" : "移除校样…"}
          </button>
        </div>
        <output>{note}</output>
      </div>
    </>
  );
}
