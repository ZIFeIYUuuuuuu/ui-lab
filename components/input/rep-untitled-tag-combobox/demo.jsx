import React, { useState } from "react";
import { Search, X, ArrowUp, Plus } from "lucide-react";
export default function Demo() {
  const [active, setActive] = useState(0);
  const [tags, change] = useState(["React", "TypeScript"]),
    [q, search] = useState(""),
    options = [
      "React",
      "TypeScript",
      "JavaScript",
      "Next.js",
      "GraphQL",
      "Python",
      "Swift",
      "Rust",
    ].filter(
      (t) => !tags.includes(t) && t.toLowerCase().includes(q.toLowerCase()),
    ),
    add = (t) => {
      if (t) {
        change([...tags, t]);
        search("");
        setActive(0);
      }
    },
    remove = (t) => {
      change(tags.filter((x) => x !== t));
      setActive(0);
    };
  return (
    <main className="untitled-tag-combobox">
      <header>
        <h2>Technical skills</h2>
        <p>Add skills to your profile.</p>
      </header>
      <div className="border row wrap">
        {tags.map((t) => (
          <button key={t} className="selected" onClick={() => remove(t)}>
            {t}
            <X />
          </button>
        ))}
        <input
          aria-label="Search skills"
          placeholder="Search…"
          value={q}
          onChange={(e) => {
            search(e.target.value);
            setActive(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "Backspace" && !q) remove(tags.at(-1));
            if (e.key === "Enter") add(options[active]);
            if (e.key.startsWith("Arrow") && options.length) {
              e.preventDefault();
              setActive(
                (active + (e.key === "ArrowUp" ? -1 : 1) + options.length) %
                  options.length,
              );
            }
          }}
        />
      </div>
      <section className="border">
        {options.map((t, i) => (
          <button
            key={t}
            className={"spread " + (active === i ? "selected" : "")}
            onClick={() => add(t)}
          >
            {t}
            <Plus />
          </button>
        ))}
        {!options.length && <p>No matching skills</p>}
      </section>
    </main>
  );
}
