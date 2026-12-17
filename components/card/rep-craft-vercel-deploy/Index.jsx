import React, { useState, useEffect } from "react";
import { MotionConfig } from "motion/react";
import "./style.css";
export default function Demo() {
  return (
    <MotionConfig reducedMotion="user">
      <Scene />
    </MotionConfig>
  );
}
function Scene() {
  const [n, set] = useState(0);

  const [run, restart] = useState(0);
  useEffect(() => {
    let start = performance.now(),
      id = setInterval(() => {
        let t = (performance.now() - start) / 1000;
        set(Math.min(9, t));
        if (t >= 9) clearInterval(id);
      }, 100);
    return () => clearInterval(id);
  }, [run]);
  return (
    <main className="panel">
      <header className="row spread">
        <b>▲　Deployment</b>
        <small>Demo　 {n.toFixed(1)}s</small>
      </header>
      <h2>studio-web</h2>
      <small>⑂ main　·　 Production preview</small>
      {["Build", "Checks", "Edge"].map((a, i) => (
        <div key={a} className="row">
          <i className={n >= i * 3 + 3 ? "done" : n >= i * 3 ? "busy" : ""}>
            {n >= i * 3 + 3 ? "✓" : ""}
          </i>
          {a}
          <small>
            {n >= i * 3 + 3 ? "Complete" : n >= i * 3 ? "Running" : "Waiting"}
          </small>
        </div>
      ))}
      <button
        onClick={() => {
          set(0);
          restart(run + 1);
        }}
      >
        {n === 9 ? "Ready　·　" : ""}Redeploy ↻
      </button>
    </main>
  );
}
