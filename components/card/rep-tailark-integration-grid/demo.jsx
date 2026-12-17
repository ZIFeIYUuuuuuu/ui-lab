import React, { useState } from "react";
import {
  Layers,
  Globe,
  Zap,
  Cloud,
  Database,
  GitBranch,
  Command,
  Triangle,
  Aperture,
} from "lucide-react";
export default function Demo() {
  const [active, setActive] = useState(0);
  const names = [
    "Cloud",
    "Linear",
    "Vercel",
    "Git",
    "Atlas",
    "Raycast",
    "Neon",
    "Layers",
    "Web",
  ];
  return (
    <main className="tailark-integration-grid">
      <header>
        <small>INTEGRATIONS</small>
        <h2>Connect your stack</h2>
      </header>
      <section>
        {[
          Cloud,
          Aperture,
          Triangle,
          GitBranch,
          Command,
          Zap,
          Database,
          Layers,
          Globe,
        ].map((Icon, i) => (
          <button
            key={i}
            onMouseEnter={() => setActive(i)}
            onFocus={() => setActive(i)}
            onClick={() => setActive(i)}
            className={active === i ? "on" : ""}
          >
            <Icon />
            {names[i]}
          </button>
        ))}
      </section>
      <p>{names[active]} · Connection available</p>
    </main>
  );
}
