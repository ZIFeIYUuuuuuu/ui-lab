import React, { useLayoutEffect, useRef, useState } from "react";
import { Splitter } from "antd";
import "./styles.css";

const copy =
  "印张在交付前需要核对页序和裁切线。文字行过宽时，眼睛从行尾回到下一行起点需要跨过更远距离。";
export default function ReadingMeasureDock({ avoid = false }) {
  const column = useRef(null),
    para = useRef(null);
  const [size, setSize] = useState("64%"),
    [reading, setReading] = useState({ lines: 0, first: 0 });
  useLayoutEffect(() => {
    const el = para.current,
      range = document.createRange();
    function inspect() {
      const text = el.firstChild;
      range.selectNodeContents(text);
      const lines = range.getClientRects().length;
      let first = 0,
        top;
      for (let i = 0; i < text.length; i++) {
        range.setStart(text, i);
        range.setEnd(text, i + 1);
        const y = range.getBoundingClientRect().top;
        if (i === 0) top = y;
        else if (Math.abs(top - y) > 1) break;
        first++;
      }
      setReading({ lines, first });
    }
    const observer = new ResizeObserver(inspect);
    observer.observe(el);
    inspect();
    return () => observer.disconnect();
  }, []);
  return (
    <section className="fn-lab">
      <Splitter
        style={{ height: 210, border: "1px solid #cdd9d2" }}
        onResize={(values) => setSize(values[0])}
      >
        <Splitter.Panel size={size} min="30%" max="88%">
          <section
            ref={column}
            style={{ height: "100%", overflow: "auto", padding: 12 }}
          >
            <h3>印张阅读栏</h3>
            <p
              ref={para}
              style={{ lineHeight: 1.7, maxWidth: avoid ? "none" : "38ch" }}
            >
              {copy.repeat(5)}
            </p>
          </section>
        </Splitter.Panel>
        <Splitter.Panel>
          <aside style={{ padding: 8 }}>版心标注</aside>
        </Splitter.Panel>
      </Splitter>
      <button onClick={() => setSize(size === "40%" ? "70%" : "40%")}>
        切换校对栏宽
      </button>
      <output>
        印张正文 {reading.lines} 行 · 首行 {reading.first} 字
      </output>
    </section>
  );
}
