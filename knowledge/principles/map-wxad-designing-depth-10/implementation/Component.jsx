import React, { useState } from "react";
import {
  IonList,
  IonItem,
  IonLabel,
  IonReorder,
  IonReorderGroup,
  setupIonicReact,
} from "@ionic/react";
import "@ionic/react/css/core.css";
setupIonicReact();
export default function BinderyOrder({ avoid = false }) {
  const [items, order] = useState(["春季刊", "夏季刊", "秋季刊"]);
  return (
    <section className="fn-lab">
      <h3>封面签收顺序</h3>
      <IonList>
        <IonReorderGroup
          disabled={false}
          onIonReorderEnd={async (e) => {
            const next = await e.detail.complete([...items]);
            if (Array.isArray(next)) order(next);
          }}
        >
          {items.map((s, i) => (
            <IonItem key={s}>
              <IonLabel style={{ paddingLeft: avoid ? i * 30 : i * 5 }}>
                {s}
              </IonLabel>
              <IonReorder slot="end" aria-label={"移动" + s} />
            </IonItem>
          ))}
        </IonReorderGroup>
      </IonList>
      <output>{items.join(" → ")}</output>
    </section>
  );
}
