import React, { useState } from "react";
import { Check, Minus } from "lucide-react";
export default function Demo() {
  const [active, setActive] = useState(0);
  const plans = ["Solo", "Studio", "Scale"];
  return (
    <main className="tailark-compare-table">
      <header className="spread wrap">
        <h2>Compare plans</h2>
        <div>
          {plans.map((t, i) => (
            <button
              key={t}
              onClick={() => setActive(i)}
              className={active === i ? "primary" : ""}
            >
              {t}
            </button>
          ))}
        </div>
      </header>
      <table>
        <thead>
          <tr>
            <th>Features</th>
            {plans.map((t, i) => (
              <th key={t} className={i === active ? "on" : ""}>
                {t}
                <small>
                  {i === active ? "Best fit" : "$" + [9, 29, 79][i]}
                </small>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[
            "Unlimited files",
            "Version history",
            "Team spaces",
            "Custom roles",
            "SAML SSO",
          ].map((t, j) => (
            <tr key={t}>
              <td>{t}</td>
              {plans.map((v, i) => (
                <td key={v} className={i === active ? "on" : ""}>
                  {i >= Math.floor(j / 2) ? (
                    <Check key={active} className="fade" />
                  ) : (
                    <Minus color="#ccc" />
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
