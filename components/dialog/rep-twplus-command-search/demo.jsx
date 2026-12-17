import React, { useState } from "react";
import { Search, ArrowDown, ArrowUp, FileText } from "lucide-react";
export default function Demo() {
  const [active, setActive] = useState(0);
  const [q, search] = useState(""),
    [opened, open] = useState(""),
    results = [
      "Brand guidelines",
      "Product roadmap",
      "Engineering notes",
      "Design system",
      "Research library",
    ].filter((t) => t.toLowerCase().includes(q.toLowerCase())),
    current = results[active],
    docs = {
      "Brand guidelines": "Logo, color and typography standards",
      "Product roadmap": "Milestones for the next quarter",
      "Engineering notes": "Weekly architecture decisions",
      "Design system": "Foundations and reusable patterns",
      "Research library": "Interviews and usability reports",
    };
  return (
    <main className="twplus-command-search">
      {opened ? (
        <section>
          <h2>{opened}</h2>
          <p>{docs[opened]}</p>
          <button onClick={() => open("")}>← Search again</button>
        </section>
      ) : (
        <>
          <label className="row">
            <Search />
            <input
              autoFocus
              placeholder="Search documents…"
              value={q}
              onChange={(e) => {
                search(e.target.value);
                setActive(0);
              }}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  search("");
                  setActive(0);
                }
                if (!current) return;
                if (e.key === "Enter") open(current);
                if (["ArrowUp", "ArrowDown"].includes(e.key)) {
                  e.preventDefault();
                  setActive(
                    (active +
                      (e.key === "ArrowDown" ? 1 : -1) +
                      results.length) %
                      results.length,
                  );
                }
              }}
            />
            <small>ESC</small>
          </label>
          <article>
            <section>
              <small>Documents</small>
              {results.map((v, i) => (
                <button
                  key={v}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  onClick={() => open(v)}
                  className={active === i ? "on" : ""}
                >
                  <FileText />
                  {v}
                </button>
              ))}
              {!current && <p>No documents found</p>}
            </section>
            {current && (
              <aside key={current} className="fade">
                <FileText />
                <h2>{current}</h2>
                <p>{docs[current]}</p>
                <button className="primary" onClick={() => open(current)}>
                  Open document ↵
                </button>
              </aside>
            )}
          </article>
        </>
      )}
    </main>
  );
}
