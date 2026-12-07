import React, { useState } from "react";
import {
  IonSegment,
  IonSegmentButton,
  IonLabel,
  setupIonicReact,
} from "@ionic/react";
import "@ionic/react/css/core.css";
setupIonicReact();
export default function SheetChoice({ avoid = false }) {
  const [page, pick] = useState("封面");
  return (
    <section className="fn-lab">
      <IonSegment
        aria-label="预览校样"
        value={page}
        onIonChange={(e) => pick(e.detail.value)}
      >
        {["封面", "正文"].map((value) => (
          <IonSegmentButton
            key={value}
            value={value}
            onPointerDown={avoid ? () => pick(value) : undefined}
          >
            <IonLabel>{value}</IonLabel>
          </IonSegmentButton>
        ))}
      </IonSegment>
      <article style={{ padding: 16, background: "#e3ece1" }}>
        {page === "封面" ? "冬季印刷 · 书封" : "第一章 · 排版校样"}
      </article>
      <output>当前预览：{page}</output>
    </section>
  );
}
