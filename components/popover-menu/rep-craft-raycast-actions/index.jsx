import React, {
  useState as state,
  useEffect as effect,
  useRef as ref,
} from "react";
import "./styles.css";
import {
  Copy,
  NotebookPen,
  Plus,
  Search,
  TextSelect,
  Trash2,
  Triangle,
} from "lucide-react";
export default function Widget() {
  const project = false,
    [open, toggle] = state(true),
    [query, type] = state(""),
    [env, filter] = state("All"),
    [n, set] = state(0),
    [title, select] = state(project ? "Acme / Dashboard" : "Quick notes"),
    [note, edit] = state("Launch checklist");
  const items = (
    project
      ? ["Dashboard", "Commerce", "Marketing", "Documentation"]
      : ["New note", "Duplicate note", "Select text", "Clear note"]
  )
    .map((label, i) => ({ label, i, group: i % 2 ? "Preview" : "Production" }))
    .filter(
      (x) =>
        x.label.toLowerCase().includes(query.toLowerCase()) &&
        (env === "All" || env === x.group),
    );
  function choose(x) {
    if (!x) return;
    if (project) select("Acme / " + x.label);
    else {
      if (x.i === 1) edit(note + " (copy)");
      if (x.i === 0 || x.i === 3) edit("");
      requestAnimationFrame(() => {
        let el = document.getElementById("quick-note");
        el.focus();
        if (x.i === 2) el.select();
      });
    }
    toggle(false);
  }
  effect(() => {
    function key(e) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        toggle(!open);
      } else if (open) {
        if (e.key === "Escape") toggle(false);
        if (e.key === "Enter") choose(items[n]);
        if (e.key.startsWith("Arrow") && items.length)
          set(
            (n + (e.key === "ArrowDown" ? 1 : -1) + items.length) %
              items.length,
          );
        if (!project && e.metaKey && +e.key) choose(items[e.key - 1]);
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  return (
    <section className="craft-raycast-actions">
      <div className="box">
        <div className="row">
          {project ? <Triangle fill="white" /> : <NotebookPen />}
          {title}
          <button className="end" onClick={() => toggle(!open)}>
            {project ? "Switch" : "Actions"} <kbd>⌘ K</kbd>
          </button>
        </div>
        {!project && (
          <input
            id="quick-note"
            value={note}
            onChange={(e) => edit(e.target.value)}
            placeholder="Write a note…"
          />
        )}
        {open && (
          <article className="pop">
            <div className="row">
              <Search />
              <input
                autoFocus
                value={query}
                onChange={(e) => {
                  type(e.target.value);
                  set(0);
                }}
                placeholder={project ? "Find a project…" : "Search actions…"}
              />
            </div>
            {project &&
              ["All", "Production", "Preview"].map((x) => (
                <button
                  key={x}
                  className={env === x ? "on" : ""}
                  onClick={() => {
                    filter(x);
                    set(0);
                  }}
                >
                  {x}
                </button>
              ))}
            {items.map((x, i) => (
              <button
                key={x.label}
                className={"row " + (n === i ? "on" : "")}
                onMouseEnter={() => set(i)}
                onClick={() => choose(x)}
              >
                {project ? (
                  <i />
                ) : (
                  [<Plus />, <Copy />, <TextSelect />, <Trash2 />][x.i]
                )}
                {x.label}
                <small className="end">
                  {project ? x.group : <kbd>⌘ {i + 1}</kbd>}
                </small>
              </button>
            ))}
            {!items.length && <p>No results</p>}
            <footer>
              <small>
                ↑ ↓ Navigate　 ↵ {project ? "Switch" : "Run"}　 Esc Close
              </small>
            </footer>
          </article>
        )}
      </div>
    </section>
  );
}
