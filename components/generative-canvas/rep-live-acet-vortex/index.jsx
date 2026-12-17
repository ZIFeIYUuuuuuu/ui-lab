import React, { useEffect, useRef } from "react";
import { createNoise3D } from "./noise.js";
import "./style.css";
function run(canvas) {
  const ctx = canvas.getContext("2d"),
    noise = createNoise3D(),
    reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const random = Math.random;
  function spawn() {
    return {
      x: 1440 * random(),
      y: 425 + 200 * random(),
      vx: 0,
      vy: 0,
      age: 0,
      life: 50 + 150 * random(),
      speed: 1.5 * random(),
      radius: 1 + 2 * random(),
      hue: 220 + 100 * random(),
    };
  }
  const particles = Array.from({ length: 700 }, spawn);
  let tick = 0,
    frame;
  function draw() {
    tick++;
    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, 598, 480);
    ctx.lineCap = "round";
    for (const p of particles) {
      const angle = noise(p.x / 800, p.y / 800, tick / 2000) * 6 * Math.PI;
      p.vx = (p.vx + Math.cos(angle)) / 2;
      p.vy = (p.vy + Math.sin(angle)) / 2;
      // Crop the central portion of the original 1440 × 1050 field.
      const x = p.x - 421,
        y = p.y - 285;
      p.x += p.vx * p.speed;
      p.y += p.vy * p.speed;
      if (x > -4 && x < 602 && y > -4 && y < 484) {
        ctx.lineWidth = p.radius;
        ctx.strokeStyle =
          "hsla(" +
          p.hue +
          ",100%,60%," +
          Math.abs(((p.age / p.life + 0.5) % 1) - 0.5) * 2 +
          ")";
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(p.x - 421, p.y - 285);
        ctx.stroke();
      }
      if (++p.age > p.life || p.x < 0 || p.x > 1440 || p.y < 0 || p.y > 1050)
        Object.assign(p, spawn());
    }
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const blur of [8, 4, 0]) {
      ctx.filter = blur ? "blur(" + blur + "px) brightness(200%)" : "none";
      ctx.drawImage(canvas, 0, 0);
    }
    ctx.restore();
    if (!reduce.matches) frame = requestAnimationFrame(draw);
  }
  function restart() {
    cancelAnimationFrame(frame);
    if (reduce.matches) for (const p of particles) p.age = random() * p.life;
    draw();
  }
  restart();
  reduce.addEventListener("change", restart);
  return () => {
    cancelAnimationFrame(frame);
    reduce.removeEventListener("change", restart);
  };
}
export default function Vortex() {
  const ref = useRef(null);
  useEffect(() => run(ref.current), []);
  return (
    <section className="ac-vortex">
      <canvas ref={ref} width="598" height="480" aria-hidden="true" />
      <h2>The hell is this?</h2>
      <p>
        This is chemical burn. It'll hurt more than you've ever been burned and
        you'll have a scar.
      </p>
      <div>
        <button type="button">Order now</button>
        <button type="button">Watch trailer</button>
      </div>
    </section>
  );
}
