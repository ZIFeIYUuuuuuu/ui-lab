import type { CSSProperties } from "react";
import styles from "./curated-motion.module.css";

const words = ["先看见", "轮廓，", "再读", "细节。"];

export function BlurTextExample({ animationActive }: { animationActive: boolean }) {
  return <section className={styles.blurStage} data-playing={animationActive}>
    <p>对焦练习</p>
    <h2 aria-label={words.join("")}>
      {words.map((word, index) => <span key={word} aria-hidden="true" style={{ "--word": index } as CSSProperties}>{word}</span>)}
    </h2>
  </section>;
}
