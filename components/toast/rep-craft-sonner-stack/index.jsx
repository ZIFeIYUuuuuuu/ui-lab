import React, {
  useState as state,
  useEffect as effect,
  useRef as ref,
} from "react";
import "./styles.css";
import { CircleCheck, X } from "lucide-react";
export default function Widget() {
  const [items, set] = state([3, 2, 1]),
    id = ref(3);
  return (
    <section className="craft-sonner-stack">
      <button
        className="primary"
        onClick={() => {
          const n = ++id.current;
          set([n, ...items].slice(0, 3));
        }}
      >
        Add notification
      </button>
      <aside>
        {items.map((x, i) => (
          <div className="box row" key={x} style={{ "--i": i, zIndex: 4 - i }}>
            <CircleCheck />
            Revision {x} saved
            <button
              aria-label="Dismiss"
              className="end"
              onClick={() => set(items.filter((v) => v !== x))}
            >
              <X />
            </button>
          </div>
        ))}
      </aside>
    </section>
  );
}
