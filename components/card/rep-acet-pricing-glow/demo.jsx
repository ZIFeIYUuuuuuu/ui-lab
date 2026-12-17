import React, { useState } from "react";
import "./styles.css";
import * as Icon from "lucide-react";
export default function Demo() {
  const [active, set] = useState(1);
  const plans = ["Free", "Pro", "Team"],
    [chosen, choose] = useState(null);
  return (
    <section className="rep-acet-pricing-glow">
      <nav>
        {plans.map((name, j) => (
          <button key={name} aria-pressed={active === j} onClick={() => set(j)}>
            {name}
          </button>
        ))}
      </nav>
      <div className={active === 1 ? "glow" : ""}>
        <article className="panel">
          <div className="row">
            <h2>{plans[active]}</h2>
            {active === 1 && <span className="pill">✦ Popular</span>}
          </div>
          <strong key={active}>${[0, 29, 99][active]}</strong>
          <small> / month</small>
          {[
            ["1 seat", "5 seats", "25 seats"][active],
            [2, 100, 500][active] + " GB storage",
            ["Community", "Priority", "Dedicated"][active] + " support",
          ].map((x) => (
            <p className="row" key={x}>
              <Icon.Check size={16} />
              {x}
            </p>
          ))}
          <button className="cta" onClick={() => choose(active)}>
            {chosen === active ? "✓ Selected" : "Choose " + plans[active]}
          </button>
        </article>
      </div>
    </section>
  );
}
