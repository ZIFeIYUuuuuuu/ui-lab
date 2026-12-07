import React, { useId, useRef, useState } from "react";
import { IonMenu, setupIonicReact } from "@ionic/react";
import "@ionic/react/css/core.css";
setupIonicReact();
export default function PanelTravel({ inherited = false }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, ""),
    menu = useRef(null),
    doc = useRef(null);
  const [status, report] = useState("等待测量");
  function measure(label) {
    const x =
      doc.current.getBoundingClientRect().left -
      doc.current.parentElement.getBoundingClientRect().left;
    report(label + " · 文稿横向偏移 " + x.toFixed(0) + " px");
  }
  return (
    <section className="fn-lab">
      <div
        style={{
          position: "relative",
          isolation: "isolate",
          overflow: "hidden",
          height: 240,
        }}
      >
        <IonMenu
          ref={menu}
          menuId={"index-" + id}
          contentId={"document-" + id}
          type={inherited ? "push" : "overlay"}
          onIonDidOpen={() => measure("已展开")}
          onIonDidClose={() => measure("已收起")}
          style={{ "--width": "min(67%,230px)", position: "absolute" }}
        >
          <div style={{ padding: 12 }}>
            <h3>装订索引</h3>
            <ol>
              {["封面", "扉页", "正文", "附录"].map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
            <button onClick={() => menu.current.close()}>收起索引</button>
          </div>
        </IonMenu>
        <article
          ref={doc}
          id={"document-" + id}
          style={{ height: "100%", padding: 12, background: "#edf3eb" }}
        >
          <h3>印刷档案</h3>
          <button onClick={() => menu.current.open()}>打开展开索引</button>
          <ol>
            {["选纸确认", "装订检查", "裁边复核", "校样签发"].map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
        </article>
      </div>
      <output>{status}</output>
    </section>
  );
}
