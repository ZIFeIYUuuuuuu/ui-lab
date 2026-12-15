import React, { useState } from "react";
import { useReducedMotion } from "motion/react";
import { ArrowLeftRight, Play, ChevronLeft } from "lucide-react";
import "./styles.css";
const photos = [
  new URL("./assets/0.jpg", import.meta.url).href,
  new URL("./assets/1.jpg", import.meta.url).href,
];
export default function Index() {
  const [flip, swap] = useState(false),
    [mode, choose] = useState(0),
    [play, start] = useState(false);
  const reduced = useReducedMotion();
  const frames = flip ? [1, 0] : [0, 1];
  const transform = [
    "scale(1.24)",
    "perspective(900px) scale(1.28) rotateY(-12deg) translateX(5%)",
    "scale(1.25) translateX(-9%)",
  ][mode];
  return (
    <section className="r12">
      <div className="stage">
        {frames.map((n, i) => (
          <div key={n} className="frame" style={{ left: i ? "50.4%" : 0 }}>
            <img src={photos[n]} alt="" />
            <span className="glass">{i ? "End frame" : "Start frame"}</span>
          </div>
        ))}
        <button
          className="swap"
          disabled={play}
          aria-label="交换首尾帧"
          onClick={() => {
            start(false);
            swap((v) => !v);
          }}
        >
          <ArrowLeftRight />
        </button>
        <div className="fill preview" style={{ opacity: +play }}>
          {frames.map((n, i) => (
            <img
              key={n}
              src={photos[n]}
              alt=""
              style={{
                opacity: i ? +play : 1,
                transform: play ? transform : "none",
                transition: play
                  ? "opacity 1.7s .55s,transform 2.7s ease-in-out"
                  : "opacity .35s,transform .5s",
              }}
            />
          ))}
        </div>
      </div>
      <footer>
        <div className="glass">
          {["Push In", "Orbit", "Pan"].map((m, i) => (
            <button
              key={m}
              aria-pressed={i === mode}
              onClick={() => {
                choose(i);
                start(false);
              }}
            >
              {m}
            </button>
          ))}
        </div>
        <button className="primary" onClick={() => start((v) => !v)}>
          {play ? <ChevronLeft /> : <Play />}
          {play ? "返回" : "预览"}
        </button>
      </footer>
    </section>
  );
}
