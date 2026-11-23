import { useEffect, useState } from "react";
import styles from "./curated-motion.module.css";

const message = "SIGNAL LOCKED";
const glyphs = "0123456789#%?+";
const duration = 720;
const step = 55;

export function DecryptedTextExample({ pointerMotion, motionEnabled }: { pointerMotion: boolean; motionEnabled: boolean }) {
  const [started, setStarted] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(duration);

  useEffect(() => {
    if (!motionEnabled || started === null) return;
    const timer = window.setInterval(() => {
      const next = performance.now() - started;
      setElapsed(Math.min(next, duration));
      if (next >= duration) window.clearInterval(timer);
    }, step);
    return () => window.clearInterval(timer);
  }, [started, motionEnabled]);

  function replay() {
    setElapsed(0);
    setStarted(performance.now());
  }

  const playing = motionEnabled && elapsed < duration;
  const resolved = Math.floor(elapsed / duration * message.length);
  return <section className={styles.decryptStage} onPointerEnter={pointerMotion ? replay : undefined}>
    <p>深空信号 · 解码</p>
    <h2 aria-label={message} data-decoded={!playing}>
      {Array.from(message, (character, index) => {
        const scrambled = playing && index >= resolved && character !== " ";
        return <span aria-hidden="true" data-scrambled={scrambled} key={index}>
          {scrambled ? glyphs[(index * 7 + Math.floor(elapsed / step) * 3) % glyphs.length] : character}
        </span>;
      })}
    </h2>
    <button type="button" disabled={!motionEnabled} onClick={replay}>重播解码</button>
  </section>;
}
