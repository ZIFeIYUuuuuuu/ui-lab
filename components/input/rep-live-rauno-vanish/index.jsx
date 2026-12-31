import React, { useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import "./style.css";

function dissolve(canvas, input, finish) {
  const context = canvas.getContext("2d", { willReadFrequently: true });
  const { width, height } = canvas;
  context.clearRect(0, 0, width, height);
  context.font = "32px " + getComputedStyle(input).fontFamily;
  context.textBaseline = "middle";
  context.fillStyle = "#171717";
  context.fillText(input.value, -input.scrollLeft * 2, height / 2 + 1);
  input.parentElement.style.setProperty(
    "--caret",
    Math.min(198, context.measureText(input.value).width / 2 - input.scrollLeft) + "px",
  );
  const pixels = context.getImageData(0, 0, width, height).data;
  const particles = [];
  let extent = 1;
  for (let offset = 3; offset < pixels.length; offset += 4) {
    const density = pixels[offset] / 255;
    if (!density) continue;
    const left = Math.floor(offset / 4) % width;
    const top = Math.floor(offset / 4 / width);
    extent = Math.max(extent, left);
    particles.push({
      left,
      top,
      density,
      dx: Math.random() * 50 - 18,
      dy: Math.random() * 50 - 25,
      life: 450 + Math.random() * 385,
    });
  }
  const started = performance.now();
  let frame;
  function render(now) {
    const elapsed = now - started;
    context.clearRect(0, 0, width, height);
    for (const pixel of particles) {
      const age = Math.max(0, elapsed - 470 * (1 - pixel.left / extent)) / pixel.life;
      if (age >= 1) continue;
      context.globalAlpha = pixel.density * (1 - age);
      const spread = Math.sqrt(age);
      context.fillRect(pixel.left + pixel.dx * spread, pixel.top + pixel.dy * spread, 1.4, 1.4);
    }
    context.globalAlpha = 1;
    if (elapsed < 1400) frame = requestAnimationFrame(render);
    else finish();
  }
  frame = requestAnimationFrame(render);
  return () => cancelAnimationFrame(frame);
}

export default function VanishInput({ placeholder = "What do you need?", onSubmit }) {
  const canvas = useRef(null);
  const stop = useRef(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => () => stop.current?.(), []);
  function submit(event) {
    if (event.key !== "Enter" || event.nativeEvent.isComposing || busy || !text.trim()) return;
    event.preventDefault();
    onSubmit?.(text);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return setText("");
    setBusy(true);
    stop.current = dissolve(canvas.current, event.currentTarget, () => {
      setText("");
      setBusy(false);
    });
  }
  return (
    <div className="vanishing" data-busy={busy}>
      <div className="vanishing-field">
        <Search size={16} aria-hidden="true" />
        <input
          type="text"
          aria-label="Query"
          autoComplete="off"
          placeholder={placeholder}
          value={text}
          onKeyDown={submit}
          readOnly={busy}
          onChange={(event) => setText(event.target.value)}
        />
        <canvas ref={canvas} width="400" height="80" aria-hidden="true" />
      </div>
      <span>Type and press Enter</span>
    </div>
  );
}
