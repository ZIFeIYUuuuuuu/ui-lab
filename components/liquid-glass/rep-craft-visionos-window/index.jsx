import React, {
  useState as state,
  useEffect as effect,
  useRef as ref,
} from "react";
import "./styles.css";
import { Images, Mountain, Trees, Waves } from "lucide-react";
const images = [
  new URL("./assets/0.jpg", import.meta.url).href,
  new URL("./assets/1.jpg", import.meta.url).href,
  new URL("./assets/2.jpg", import.meta.url).href,
];
export default function Widget() {
  const [n, set] = state(1),
    titles = ["Lakes", "Peaks", "Forest"];
  return (
    <section className="craft-visionos-window">
      <div
        className="scene row"
        onPointerMove={(e) =>
          e.currentTarget.style.setProperty(
            "--angle",
            (e.clientX / innerWidth) * 360 + "deg",
          )
        }
      >
        <img src={images[0]} alt="Lake" />
        <nav>
          {[<Waves />, <Mountain />, <Trees />].map((x, i) => (
            <button
              aria-label={titles[i]}
              key={i}
              className={n === i ? "active" : ""}
              onClick={() => set(i)}
            >
              {x}
            </button>
          ))}
        </nav>
        <article>
          <div className="row">
            <Images /> {titles[n]}
            <small className="end">0{n + 1} / 03</small>
          </div>
          <img className="pop" key={n} src={images[n]} alt={titles[n]} />
        </article>
      </div>
    </section>
  );
}
