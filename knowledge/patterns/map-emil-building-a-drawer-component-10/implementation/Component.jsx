import React, { useRef, useState } from "react";
import { Sheet } from "react-modal-sheet";
import "./styles.css";

export default function ReadingStops({ avoid = false }) {
  const sheet = useRef(null);
  const [open, setOpen] = useState(false),
    [long, setLong] = useState(false),
    [at, snap] = useState(1);
  const stops = avoid && long ? [0, 0.7, 1] : [0, 0.42, 1];
  return (
    <section className="fn-lab">
      <h3>送印交付说明</h3>
      <p>阅读正文时可停靠在摘要或全文位置。</p>
      <button onClick={() => setOpen(true)}>打开交付说明</button>
      <Sheet
        ref={sheet}
        isOpen={open}
        onClose={() => setOpen(false)}
        snapPoints={stops}
        initialSnap={1}
        onSnap={snap}
      >
        <Sheet.Container>
          <Sheet.Header />
          <Sheet.Content>
            <div style={{ padding: "10px 22px 28px" }}>
              <h3>纸样交付</h3>
              <button onClick={() => sheet.current?.snapTo(at === 2 ? 1 : 2)}>
                切换停靠层级
              </button>
              <button onClick={() => setLong(!long)}>
                {long ? "收起长说明" : "展开长说明"}
              </button>
              <p>
                {long
                  ? "校对页码，检查出血线，并核对油墨批号。"
                  : "核对纸材与印次。"}
              </p>
              <output>
                停点 {at} · {Math.round((stops[at] || 0) * 100)}%
              </output>
              <button onClick={() => setOpen(false)}>完成阅读</button>
            </div>
          </Sheet.Content>
        </Sheet.Container>
        <Sheet.Backdrop onTap={() => setOpen(false)} />
      </Sheet>
    </section>
  );
}
