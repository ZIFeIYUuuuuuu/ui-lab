import React, { useRef, useState } from "react";
import { IonModal, setupIonicReact } from "@ionic/react";
import "@ionic/react/css/core.css";
setupIonicReact();
const stages = { 0.28: "任务预览", 0.58: "协作检查", 0.92: "完整校样" };
export default function ReviewStops({ avoid = false }) {
  const panel = useRef(null),
    [open, setOpen] = useState(false),
    [point, setPoint] = useState(0.28);
  const stops = avoid ? [0, 0.28, 0.92] : [0, 0.28, 0.58, 0.92];
  return (
    <section className="fn-lab">
      <article style={{ borderLeft: "4px solid #658d79", padding: "0 14px" }}>
        <small>装订工单 / PRESS-08</small>
        <h3>夏季刊合版复核</h3>
        <p>签收纸张 → 检查色样 → 完整交付</p>
      </article>
      <button
        onClick={() => {
          setPoint(0.28);
          setOpen(true);
        }}
      >
        打开流程面板
      </button>
      <IonModal
        ref={panel}
        isOpen={open}
        mode="ios"
        breakpoints={stops}
        initialBreakpoint={0.28}
        handle
        handleBehavior="cycle"
        onDidDismiss={() => setOpen(false)}
        onIonBreakpointDidChange={(e) => setPoint(e.detail.breakpoint)}
        style={{ "--height": "min(80vh,580px)" }}
      >
        <div style={{ padding: 26 }}>
          <h3>{stages[point]}</h3>
          <p>PRESS-08 · 压纹与封面裁切</p>
          <button
            onClick={() =>
              panel.current.setCurrentBreakpoint(
                stops[Math.min(stops.length - 1, stops.indexOf(point) + 1)],
              )
            }
          >
            下一停点
          </button>
          <button onClick={() => panel.current.dismiss()}>关闭面板</button>
          {point >= 0.58 && <p>检查书脊、骑马订位置及裁切边。</p>}
        </div>
      </IonModal>
      <output>
        停点 {Math.round(point * 100)}% · {stages[point]}
      </output>
    </section>
  );
}
