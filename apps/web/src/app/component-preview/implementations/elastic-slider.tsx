import { useRef, useState, type CSSProperties, type PointerEvent } from "react";
import styles from "./curated-motion.module.css";

export function ElasticSliderExample({ motionEnabled }: { motionEnabled: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState(42);
  const [stretch, setStretch] = useState(0);
  const [dragging, setDragging] = useState(false);

  function move(event: PointerEvent<HTMLDivElement>) {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    const fraction = (event.clientX - left) / width;
    const clamped = Math.max(0, Math.min(1, fraction));
    setValue(Math.round(clamped * 100));
    setStretch(Math.max(-.16, Math.min(.16, (fraction - clamped) * .55)));
  }

  function release() {
    setDragging(false);
    setStretch(0);
  }

  return <section className={styles.elasticStage}>
    <div className={styles.elasticLabel}><label htmlFor="elastic-level">监听音量</label><output htmlFor="elastic-level">{value}%</output></div>
    <div className={styles.elasticControl} data-dragging={dragging}
      style={{ "--level": `${value}%`, "--stretch": 1 + Math.abs(motionEnabled ? stretch : 0),
        "--offset": `${motionEnabled ? stretch * 50 : 0}%` } as CSSProperties}
      onPointerDown={(event) => {
        if (!event.isPrimary || event.button !== 0) return;
        event.preventDefault();
        event.currentTarget.setPointerCapture(event.pointerId);
        input.current?.focus({ preventScroll: true });
        setDragging(true);
        move(event);
      }}
      onPointerMove={(event) => { if (event.currentTarget.hasPointerCapture(event.pointerId)) move(event); }}
      onLostPointerCapture={release}>
      <div className={styles.elasticTrack} data-elastic-track aria-hidden="true"><span /></div>
      <input ref={input} id="elastic-level" type="range" min="0" max="100" value={value}
        onChange={(event) => setValue(event.currentTarget.valueAsNumber)} />
    </div>
  </section>;
}
