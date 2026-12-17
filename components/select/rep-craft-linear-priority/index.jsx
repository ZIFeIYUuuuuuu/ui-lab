import React, {
  useState as state,
  useEffect as effect,
  useRef as ref,
} from "react";
import "./styles.css";
import { Check, ChevronsUpDown, CircleAlert } from "lucide-react";
export default function Widget() {
  const [n, set] = state(2),
    [open, toggle] = state(false),
    labels = ["Urgent", "High", "Medium", "Low"];
  function choose(i) {
    set(i);
    toggle(false);
  }
  effect(() => {
    function key(e) {
      if (/^[1-4]$/.test(e.key)) choose(+e.key - 1);
      if (e.key === "Escape") toggle(false);
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  function bars(i) {
    return i === 0 ? (
      <CircleAlert color="#fb704c" />
    ) : (
      <span>
        {[1, 2, 3].map((x) => (
          <i
            key={x}
            style={{ height: x * 4 + 2, opacity: x <= 4 - i ? 1 : 0.25 }}
          />
        ))}
      </span>
    );
  }
  return (
    <section className="craft-linear-priority">
      <button
        className="row trigger"
        onClick={() => toggle(!open)}
        aria-expanded={open}
      >
        <div className="pop" key={n}>
          {bars(n)}
        </div>
        {labels[n]}
        <ChevronsUpDown />
      </button>
      {open && (
        <aside className="box pop">
          {labels.map((x, i) => (
            <button className="row" key={x} onClick={() => choose(i)}>
              {bars(i)}
              {x}
              {n === i && <Check />}
              <kbd className="end">{i + 1}</kbd>
            </button>
          ))}
        </aside>
      )}
    </section>
  );
}
