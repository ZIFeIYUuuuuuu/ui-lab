import React, {
  useState as state,
  useEffect as effect,
  useRef as ref,
} from "react";
import "./styles.css";
import { Pause, Play } from "lucide-react";
const images = [new URL("./assets/0.jpg", import.meta.url).href];
export default function Widget() {
  const [open, set] = state(true),
    [play, toggle] = state(true),
    [t, time] = state(67);
  effect(() => {
    if (play) {
      let id = setInterval(() => time((x) => (x + 1) % 214), 1000);
      return () => clearInterval(id);
    }
  }, [play]);
  return (
    <section className="craft-ios-music-pill">
      <article className={open ? "wide" : ""}>
        <button className="row" onClick={() => set(!open)} aria-expanded={open}>
          <img src={images[0]} alt="Midnight" />
          <span>
            Midnight
            <br />
            <small>North Coast</small>
          </span>
          <div className="end row">
            {Array.from({ length: 7 }, (_, i) => (
              <i
                key={i}
                style={{
                  animationDelay: -i * 0.21 + "s",
                  animationPlayState: play ? "running" : "paused",
                }}
              />
            ))}
          </div>
        </button>
        {open && (
          <footer className="pop">
            <div className="row">
              <small>
                {Math.floor(t / 60)}:{String(t % 60).padStart(2, "0")}
              </small>
              <input
                aria-label="Position"
                type="range"
                max="213"
                value={t}
                onChange={(e) => time(+e.target.value)}
              />
              <small>3:33</small>
            </div>
            <button aria-label="Play or pause" onClick={() => toggle(!play)}>
              {play ? <Pause fill="white" /> : <Play fill="white" />}
            </button>
          </footer>
        )}
      </article>
    </section>
  );
}
