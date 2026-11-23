import { useState } from "react";
import { AudioLines, Grid2X2, Layers3, Radio } from "lucide-react";
import { Dock, DockIcon } from "../upstream/magic-ui--dock";
import styles from "./curated-motion.module.css";

const tools = [
  { label: "编排", Icon: Grid2X2 }, { label: "图层", Icon: Layers3 },
  { label: "波形", Icon: AudioLines }, { label: "监听", Icon: Radio },
];

export function DockExample({ pointerMotion }: { pointerMotion: boolean }) {
  const [selected, setSelected] = useState(0);
  return <section className={styles.dockStage} aria-label="声音工作区工具">
    <p aria-live="polite">声音工作区 · {tools[selected].label}</p>
    <Dock className={styles.dock} iconSize={37} iconMagnification={55}
      iconDistance={85} disableMagnification={!pointerMotion} direction="bottom">
      {tools.map(({ label, Icon }, index) => <DockIcon key={label} className={styles.dockIcon}>
        <button type="button" aria-label={label} aria-pressed={selected === index} onClick={() => setSelected(index)}>
          <Icon aria-hidden="true" size={19} />
        </button>
      </DockIcon>)}
    </Dock>
  </section>;
}
