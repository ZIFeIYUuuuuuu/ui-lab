import React, { useState } from "react";
import "./style.css";
export default function Pricing() {
  const [annual, set] = useState(false);
  return (
    <main>
      <header>
        <strong>Studio</strong>
        <nav style={{ "--offset": annual ? "100%" : "0%" }}>
          {["Monthly", "Yearly"].map((label, i) => (
            <button
              key={label}
              aria-pressed={annual === !!i}
              onClick={() => set(!!i)}
            >
              {label}
            </button>
          ))}
        </nav>
      </header>
      <section aria-live="polite">
        <b>$</b>
        {["4", "8"].map((digit, i) => (
          <div key={digit}>
            <span
              style={{
                transform: annual ? "translateY(-1em)" : "none",
                transitionDelay: i * 65 + "ms",
              }}
            >
              {digit}
              <br />
              {[3, 6][i]}
            </span>
          </div>
        ))}
        <small>/ month</small>
        <em data-on={annual}>Save 25%</em>
      </section>
      <footer>
        {annual ? "$432 billed annually" : "Billed monthly"} · 5 seats included
      </footer>
    </main>
  );
}
