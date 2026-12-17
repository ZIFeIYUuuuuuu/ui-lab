import React, {
  useState as state,
  useEffect as effect,
  useRef as ref,
} from "react";
import "./styles.css";
import { Blend, Frame, MousePointer2, PenTool, Type } from "lucide-react";
export default function Widget() {
  const [n, set] = state(0),
    [show, toggle] = state(true),
    [values, save] = state([1, 2, 4, 16, 50]),
    names = ["Zoom", "Frame", "Stroke", "Type", "Opacity"];
  return (
    <section className="craft-figma-island">
      <div className="box row">
        <i style={{ transform: "translateX(" + n * 48 + "px)" }} />
        {[<MousePointer2 />, <Frame />, <PenTool />, <Type />, <Blend />].map(
          (icon, i) => (
            <button
              key={i}
              aria-label={names[i]}
              onClick={() => {
                toggle(i !== n || !show);
                set(i);
              }}
            >
              {icon}
            </button>
          ),
        )}
        {show && (
          <aside key={n} className="box pop row">
            {names[n]}
            <input
              type="range"
              min="1"
              value={values[n]}
              onChange={(e) =>
                save(values.map((v, i) => (i === n ? +e.target.value : v)))
              }
            />
            {values[n]}
          </aside>
        )}
      </div>
    </section>
  );
}
