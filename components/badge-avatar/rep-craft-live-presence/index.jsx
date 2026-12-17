import React, {
  useState as state,
  useEffect as effect,
  useRef as ref,
} from "react";
import "./styles.css";
const images = [
  new URL("./assets/0.jpg", import.meta.url).href,
  new URL("./assets/1.jpg", import.meta.url).href,
  new URL("./assets/2.jpg", import.meta.url).href,
  new URL("./assets/3.jpg", import.meta.url).href,
];
export default function Widget() {
  const [n, set] = state(null),
    names = ["Mia Chen", "Theo Hall", "Ana Lee", "Max Gray"];
  return (
    <section className="craft-live-presence">
      <div className="members" onMouseLeave={() => set(null)}>
        {names.map((x, i) => (
          <button
            key={x}
            aria-label={x}
            onFocus={() => set(i)}
            onBlur={() => set(null)}
            onMouseEnter={() => set(i)}
            onClick={() => set(i)}
          >
            <img src={images[i]} alt={x} />
            <i
              style={{
                background: ["#20c889", "#20c889", "#e9a42a", "#aaa"][i],
              }}
            />
          </button>
        ))}
        {n !== null && (
          <aside key={n} className="pop box row">
            <img src={images[n]} alt="" />
            <div>
              {names[n]}
              <br />
              <small>
                {["Editing • Canvas", "Viewing • Layers", "Away", "Offline"][n]}
              </small>
            </div>
          </aside>
        )}
      </div>
    </section>
  );
}
