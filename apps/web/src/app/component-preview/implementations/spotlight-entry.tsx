import styles from "./curated-motion.module.css";

export function SpotlightEntryExample({ animationActive }: { animationActive: boolean }) {
  return <section className={styles.spotlightEntry} data-playing={animationActive}>
    <div className={styles.lightCone} aria-hidden="true" />
    <div><p>展场 02</p><h2>夜间展映</h2></div>
  </section>;
}
