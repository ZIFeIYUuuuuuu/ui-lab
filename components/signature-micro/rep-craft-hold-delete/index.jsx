import React, {
  useState as state,
  useEffect as effect,
  useRef as ref,
} from "react";
import "./styles.css";
import { Trash2, Undo2 } from "lucide-react";
export default function Widget() {
  const [held, set] = state(false),
    [gone, remove] = state(false),
    timer = ref();
  function start() {
    if (timer.current) return;
    set(true);
    timer.current = setTimeout(() => {
      navigator.vibrate?.(18);
      remove(true);
      cancel();
    }, 1200);
  }
  function cancel() {
    clearTimeout(timer.current);
    timer.current = null;
    set(false);
  }
  effect(() => () => clearTimeout(timer.current), []);
  return (
    <section className="craft-hold-delete">
      {gone ? (
        <button className="pop row" onClick={() => remove(false)}>
          <Undo2 />
          Undo deletion
        </button>
      ) : (
        <button
          className={"row " + (held ? "held" : "")}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            start();
          }}
          onLostPointerCapture={cancel}
          onBlur={cancel}
          onKeyDown={(e) => {
            if (e.key === " " || e.key === "Enter") {
              e.preventDefault();
              if (!e.repeat) start();
            }
          }}
          onKeyUp={cancel}
        >
          <i />
          <Trash2 />
          Hold to delete
        </button>
      )}
    </section>
  );
}
