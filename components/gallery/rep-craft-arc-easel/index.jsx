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
];
export default function Widget() {
  const [n, set] = state(null);
  effect(() => {
    function key(e) {
      if (e.key === "Escape") set(null);
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  return (
    <section className="craft-arc-easel">
      <article>
        {["Coast", "Sunset", "On the road", "Notes"].map((x, i) => (
          <button
            key={x}
            style={{ "--r": [-9, 7, -5, 9][i] + "deg" }}
            onClick={() => set(n === i ? null : i)}
            className={n === i ? "zoom" : ""}
          >
            {i === 3 ? (
              <span>
                Italy, June
                <br />☼<br />
                Take the slow train.
              </span>
            ) : (
              <img src={images[i]} alt={x} />
            )}
          </button>
        ))}
      </article>
    </section>
  );
}
