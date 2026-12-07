import React, { useRef, useState } from "react";
import { Tour } from "antd";
const parts = ["标题", "正文", "落款"];
export default function LayoutTour({ avoid = false }) {
  const refs = useRef({}),
    [open, setOpen] = useState(false),
    [step, setStep] = useState(0),
    [reversed, rev] = useState(false);
  const order = reversed ? [...parts].reverse() : parts;
  return (
    <section className="fn-lab">
      <div className="fn-row">
        {order.map((s) => (
          <article
            key={s}
            ref={(el) => (refs.current[s] = el)}
            style={{ padding: 12, background: "#e3ede2" }}
          >
            {s}
          </article>
        ))}
      </div>
      <button
        onClick={() => {
          setStep(0);
          setOpen(true);
        }}
      >
        开始走查
      </button>
      <button onClick={() => rev(!reversed)}>重排对象</button>
      <Tour
        open={open}
        current={step}
        onChange={setStep}
        onClose={() => setOpen(false)}
        onFinish={() => setOpen(false)}
        steps={parts.map((s) => ({
          title: s + "注记",
          description:
            s === "正文" ? "核对行宽与小字号信息。" : "核对此处的信息层级。",
          target: () => refs.current[avoid ? parts[0] : s],
        }))}
      />
    </section>
  );
}
