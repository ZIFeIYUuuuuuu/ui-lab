import React, { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import "./styles.css";
const modes = ["Idle", "Listening", "Thinking", "Speaking"];
export default function VoiceOrb() {
  const [mode, set] = useState(0),
    canvas = useRef(),
    target = useRef(0),
    reduce = useReducedMotion();
  useEffect(() => {
    const c = canvas.current.getContext("2d");
    let phase = 0,
      last = 0,
      frame,
      speed = 0.4,
      amp = 11;
    function draw(now) {
      let dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const m = target.current,
        k = reduce ? 1 : 1 - Math.exp(-6 * dt);
      speed += ([0.4, 1.7, 3, 2.1][m] - speed) * k;
      phase += dt * speed;
      amp += ([11, 38, 21, 54 + 16 * Math.sin(phase * 4)][m] - amp) * k;
      const t = phase,
        s = Math.sin;
      c.clearRect(0, 0, 600, 600);
      c.save();
      c.beginPath();
      c.arc(300, 300, 277 + amp * 0.17 * s(t * 2), 0, 7);
      c.clip();
      let sky = c.createLinearGradient(0, 0, 100, 600);
      sky.addColorStop(0, "#fff");
      sky.addColorStop(0.39, "#e3f6ff");
      sky.addColorStop(0.8, "#50b8ff");
      sky.addColorStop(1, "#1169ff");
      c.fillStyle = sky;
      c.fillRect(0, 0, 600, 600);
      for (let i = 0; i < 42; i++) {
        c.beginPath();
        for (let x = 0; x <= 600; x += 4) {
          const u = x / 600,
            a = i * 0.104;
          const y =
            170 +
            i * 6 +
            65 * s(u * 5 + t + a) +
            amp * s(u * 9 - t * 1.5 + a) +
            26 * s(u * 4 - t + a * 2);
          c.lineTo(x, y);
        }
        c.lineTo(600, 600);
        c.lineTo(0, 600);
        c.fillStyle = i < 15 ? "#69d7ff19" : i < 30 ? "#167dff20" : "#104df122";
        c.fill();
      }
      let rim = c.createRadialGradient(305, 266, 120, 300, 300, 285);
      rim.addColorStop(0, "#ffffff00");
      rim.addColorStop(0.75, "#ffffff0a");
      rim.addColorStop(1, "#d2ffff85");
      c.fillStyle = rim;
      c.fillRect(0, 0, 600, 600);
      c.restore();
      if (!reduce) frame = requestAnimationFrame(draw);
    }
    draw(performance.now());
    return () => cancelAnimationFrame(frame);
  }, [reduce, reduce ? mode : null]);
  return (
    <main className="r22">
      <canvas aria-label={modes[mode]} ref={canvas} width="600" height="600" />
      <nav>
        <motion.i
          animate={{ x: mode * 100 + "%" }}
          transition={
            reduce
              ? { duration: 0 }
              : { type: "spring", stiffness: 420, damping: 33 }
          }
        />
        {modes.map((v, i) => (
          <button
            key={v}
            aria-pressed={mode === i}
            onClick={() => {
              target.current = i;
              set(i);
            }}
          >
            {v}
          </button>
        ))}
      </nav>
    </main>
  );
}
