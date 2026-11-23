import styles from "../frame.module.css";

// Adapted from Magic UI Border Beam, b0b2e4974b1b68cd5278277c6837a27736e20c3a.
// Copyright and MIT license are preserved in ../upstream/magic-ui.LICENSE.txt.
export function BeamExample({ animationActive }: { animationActive: boolean }) {
  return <article className={styles.beam} data-playing={animationActive}>
    <div className={styles.beamMask} aria-hidden="true"><div className={styles.beamLight} style={{ offsetPath: "rect(0 auto auto 0 round 30px)" }} /></div>
    <header className={styles.demoHeader}><h2>发布预检</h2><span className={styles.inlineStatus}>检查通过</span></header>
    <p>沿边缘流动的光带</p>
    <dl className={styles.demoFacts}><dt>构建</dt><dd>版本 2.4.0</dd><dt>环境</dt><dd>生产环境</dd></dl>
  </article>;
}
