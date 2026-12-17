import React, {
  useState as state,
  useEffect as effect,
  useRef as ref,
} from "react";
import "./styles.css";
export default function Widget() {
  const [v, type] = state(""),
    [kind, set] = state("Text"),
    [n, focus] = state(0),
    [hidden, hide] = state(false),
    el = ref(),
    pos = v.lastIndexOf("/"),
    list = ["Text", "Heading", "Quote", "To-do", "Bullet list"].filter((x) =>
      x.toLowerCase().includes(v.slice(pos + 1).toLowerCase()),
    ),
    open = pos >= 0 && !hidden;
  function insert(x) {
    if (!x) return;
    set(x);
    type(v.slice(0, pos));
    el.current.focus();
  }
  return (
    <section className="craft-notion-slash">
      <article>
        <strong>Meeting notes</strong>
        <div className="row" data-kind={kind}>
          {kind === "To-do" ? (
            <input type="checkbox" />
          ) : kind === "Bullet list" ? (
            "•"
          ) : null}
          <input
            ref={el}
            autoFocus
            value={v}
            onChange={(e) => {
              type(e.target.value);
              focus(0);
              hide(false);
            }}
            placeholder={kind === "Text" ? "Type / for commands" : kind}
            onKeyDown={(e) => {
              if (!open) return;
              if (e.key === "Escape") hide(true);
              if (e.key === "Enter") insert(list[n]);
              if (list.length && e.key.startsWith("Arrow")) {
                e.preventDefault();
                focus(
                  (n + list.length + (e.key === "ArrowUp" ? -1 : 1)) %
                    list.length,
                );
              }
            }}
          />
        </div>
        {open && (
          <aside className="box pop">
            {["Basic blocks", "Lists"].map((g, j) => (
              <React.Fragment key={g}>
                {list.some(
                  (x) => +["To-do", "Bullet list"].includes(x) === j,
                ) && <small>{g}</small>}
                {list.map(
                  (x, i) =>
                    +["To-do", "Bullet list"].includes(x) === j && (
                      <button
                        key={x}
                        className={i === n ? "on" : ""}
                        onMouseEnter={() => focus(i)}
                        onClick={() => insert(x)}
                      >
                        {x}
                      </button>
                    ),
                )}
              </React.Fragment>
            ))}
            {!list.length && "No blocks found"}
          </aside>
        )}
      </article>
    </section>
  );
}
