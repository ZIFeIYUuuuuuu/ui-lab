import React, { useState } from "react";
import { Sparkles, ArrowUpRight, ChevronRight } from "lucide-react";
export default function Demo() {
  const [active, setActive] = useState(0);
  const [value, edit] = useState(
    "Build tools that give people more time to think.",
  );
  return (
    <main className="tailark-ai-hero">
      <button
        className="border"
        onClick={() => setActive(active === 2 ? 0 : 2)}
      >
        <Sparkles /> Introducing Atlas 2.0 <ChevronRight />
      </button>
      <h1>
        Clarity for every
        <br />
        line you write.
      </h1>
      <p>
        {active === 2
          ? "New in 2.0 · Private, on-device reading estimates."
          : "A quiet workspace for better thinking."}
      </p>
      <section className="border">
        <textarea
          aria-label="Draft"
          value={value}
          onChange={(e) => {
            edit(e.target.value);
            setActive(0);
          }}
        />
        <div className="spread">
          <small aria-live="polite">
            {active === 1
              ? value.trim().split(/\s+/).filter(Boolean).length +
                " words · " +
                value.length +
                " characters"
              : "●  Local console"}
          </small>
          <button className="primary" onClick={() => setActive(1)}>
            Analyze <ArrowUpRight />
          </button>
        </div>
      </section>
    </main>
  );
}
