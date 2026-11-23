import { useRef } from "react";
import styles from "./curated-motion.module.css";

export function MorphingDialogExample({ motionEnabled }: { motionEnabled: boolean }) {
  const trigger = useRef<HTMLButtonElement>(null);
  const overlay = useRef<HTMLDialogElement>(null);
  const flight = useRef<Animation>(null);

  function transition(close: boolean) {
    const dialog = overlay.current;
    const from = trigger.current;
    if (!dialog || !from) return;
    const currentTransform = close ? getComputedStyle(dialog).transform : "none";
    flight.current?.cancel();
    if (!close) dialog.showModal();
    if (!motionEnabled || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      if (close) dialog.close();
      return;
    }
    const card = from.getBoundingClientRect();
    const panel = dialog.getBoundingClientRect();
    const compressed = `translate(${card.x - panel.x}px, ${card.y - panel.y}px) scale(${card.width / panel.width}, ${card.height / panel.height})`;
    const frames = close ? [currentTransform, compressed] : [compressed, "none"];
    const animation = dialog.animate(frames.map((transform) => ({ transform })), {
      duration: close ? 200 : 310, easing: "cubic-bezier(.2,.78,.2,1)", fill: close ? "forwards" : "none",
    });
    flight.current = animation;
    if (close) void animation.finished.then(() => {
      dialog.close();
      animation.cancel();
    }, () => {});
  }

  return <section className={styles.morphStage}>
    <button type="button" className={styles.morphCard} ref={trigger} aria-haspopup="dialog" onClick={() => transition(false)}>
      <span className={styles.morphArt} aria-hidden="true" /><strong>潮汐档案</strong><span>展开现场记录 ↗</span>
    </button>
    <dialog className={styles.morphDialog} ref={overlay} aria-labelledby="tide-title"
      onCancel={(event) => { event.preventDefault(); transition(true); }}
      onClick={(event) => { if (event.target === event.currentTarget) transition(true); }}
      onClose={() => trigger.current?.focus()}>
      <div className={styles.morphContent}>
        <span className={styles.morphArt} aria-hidden="true" /><h2 id="tide-title">潮汐档案</h2>
        <p>17:42 低潮。潮线后撤，在礁石之间留下三条清晰的水纹。</p>
        <button type="button" autoFocus onClick={() => transition(true)}>返回档案</button>
      </div>
    </dialog>
  </section>;
}
