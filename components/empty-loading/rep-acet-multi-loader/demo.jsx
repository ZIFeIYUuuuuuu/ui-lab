import React, { useState, useEffect } from "react";
import "./styles.css";
import * as Icon from "lucide-react";
export default function Demo() {
  const steps = [
      "Preparing workspace",
      "Resolving dependencies",
      "Compiling modules",
      "Optimizing assets",
      "Publishing build",
      "Deployment ready",
    ],
    [t, set] = useState(0);
  useEffect(() => {
    if (
      t === steps.length ||
      matchMedia("(prefers-reduced-motion:reduce)").matches
    )
      return;
    const id = setTimeout(() => set(t + 1), 1450);
    return () => clearTimeout(id);
  }, [t]);
  return (
    <section className="rep-acet-multi-loader">
      <article className="panel">
        <header className="row">
          <Icon.Box /> Build pipeline{" "}
          <small>
            {Math.min(t + 1, steps.length)} / {steps.length}
          </small>
        </header>
        <div>
          <main
            style={{
              transform:
                "translateY(" + -Math.min(t, steps.length - 1) * 56 + "px)",
            }}
          >
            {steps.map((x, j) => (
              <p key={j} className="row" data-current={j === t}>
                {j < t ? (
                  <Icon.CircleCheck />
                ) : j === t ? (
                  <Icon.LoaderCircle />
                ) : (
                  <Icon.Circle />
                )}
                {x}
              </p>
            ))}
          </main>
        </div>
        <button
          className="pill"
          onClick={() => set(t === steps.length ? 0 : t + 1)}
        >
          {t === steps.length ? "↻  Replay" : "Next step  →"}
        </button>
      </article>
    </section>
  );
}
