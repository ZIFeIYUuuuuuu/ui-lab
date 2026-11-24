import { useRef, useState } from "react";
import { AnimatedBeam } from "../upstream/magic-ui--animated-beam";
import styles from "../frame.module.css";

const inputs = ["音轨", "字幕", "图层"];

export function RouteBeamExample({ animationActive }: { animationActive: boolean }) {
  const [selected, setSelected] = useState(0);
  const graph = useRef<HTMLDivElement>(null);
  const inputsRefs = [useRef<HTMLButtonElement>(null), useRef<HTMLButtonElement>(null), useRef<HTMLButtonElement>(null)];
  const archive = useRef<HTMLDivElement>(null);
  return <section className={styles.routeBeam} aria-label="归档数据流">
    <div className={styles.routeGraph} ref={graph} data-route-flow={animationActive}>
      <div className={styles.routeInputs}>
        {inputs.map((input, index) => <button type="button" key={input} ref={inputsRefs[index]}
          aria-pressed={selected === index} onClick={() => setSelected(index)}>{input}</button>)}
      </div>
      <div className={styles.routeTarget} ref={archive}>归档库</div>
      {animationActive && <div className={styles.routeLine} aria-hidden="true">
        <AnimatedBeam key={selected} containerRef={graph} fromRef={inputsRefs[selected]} toRef={archive}
          curvature={(selected - 1) * 16} pathColor="#6a8eaa" pathOpacity={.65}
          gradientStartColor="#b3eaff" gradientStopColor="#8f97ee" duration={2.4} />
      </div>}
    </div>
    <p role="status">{inputs[selected]} → 归档库</p>
  </section>;
}
