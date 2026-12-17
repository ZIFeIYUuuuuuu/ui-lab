import React, {
  useState as state,
  useEffect as effect,
  useRef as ref,
} from "react";
import "./styles.css";
export default function Widget() {
  const [on, set] = state(true);
  return (
    <section className="craft-skish-toggle">
      <button
        role="switch"
        aria-label="Power"
        aria-checked={on}
        onClick={() => set(!on)}
      >
        <i />
        <b />
      </button>
    </section>
  );
}
