import React, { useState } from "react";
import { ShieldCheck, Lock } from "lucide-react";
export default function Demo() {
  const [active, setActive] = useState(0);
  return (
    <main className="tailark-security-shield">
      <small>TRUST CENTER</small>
      <section key={active}>
        <ShieldCheck />
      </section>
      <h2>{active ? "ISO 27001" : "SOC 2 Type II"}</h2>
      <p>
        {active
          ? "Information security management"
          : "Security, availability and confidentiality"}
      </p>
      <div>
        {["SOC 2", "ISO 27001"].map((v, i) => (
          <button
            key={v}
            className={active === i ? "border" : ""}
            onClick={() => setActive(i)}
          >
            {v}
          </button>
        ))}
      </div>
      <footer className="spread">
        <Lock /> AES-256 encryption <span className="chip">● Active</span>
      </footer>
    </main>
  );
}
