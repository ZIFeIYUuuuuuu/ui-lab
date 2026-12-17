import React, { useState } from "react";
import { CircleCheck } from "lucide-react";
export default function Demo() {
  const [active, setActive] = useState(0);
  const groups = [
    ["Update billing page", "Audit keyboard shortcuts", "Review release notes"],
    ["Design navigation", "Connect analytics"],
    ["Publish docs"],
  ];
  return (
    <main className="twplus-underline-badge">
      <header>
        <h2>Project tasks</h2>
      </header>
      <nav>
        {["Backlog", "In progress", "Done"].map((v, i) => (
          <button
            key={v}
            aria-pressed={active === i}
            onClick={() => setActive(i)}
          >
            {v}
            <span>{groups[i].length}</span>
          </button>
        ))}
        <i style={{ transform: "translateX(" + 100 * active + "%)" }} />
      </nav>
      <section key={active} className="fade">
        {groups[active].map((v, i) => (
          <div key={v} className="row item">
            <CircleCheck color={active === 2 ? "#059669" : "#aaa"} />
            <b className="grow">{v}</b>
            <small>PRJ-{124 - active * 3 - i}</small>
          </div>
        ))}
      </section>
    </main>
  );
}
