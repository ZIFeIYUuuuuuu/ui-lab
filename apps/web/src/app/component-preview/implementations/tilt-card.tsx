import { useState } from "react";
import styles from "./curated-motion.module.css";

export function TiltCardExample({ pointerMotion }: { pointerMotion: boolean }) {
  const [layers, setLayers] = useState(false);
  return <section className={styles.tiltStage} onPointerMove={(event) => {
    if (!pointerMotion || event.pointerType === "touch") return;
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--pitch", `${(0.5 - (event.clientY - top) / height) * 18}deg`);
    event.currentTarget.style.setProperty("--yaw", `${((event.clientX - left) / width - 0.5) * 24}deg`);
  }} onPointerLeave={(event) => {
    event.currentTarget.style.removeProperty("--pitch");
    event.currentTarget.style.removeProperty("--yaw");
  }}>
    <div className={styles.tiltCard} data-layers={layers}>
      <div className={styles.tiltGraphic} aria-hidden="true" />
      <h2>轨道切片</h2>
      <button type="button" aria-pressed={layers} onClick={() => setLayers(!layers)}>深度图层</button>
    </div>
  </section>;
}
