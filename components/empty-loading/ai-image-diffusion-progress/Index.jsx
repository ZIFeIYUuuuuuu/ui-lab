import React, { useState, useEffect, useMemo, useRef } from "react";
function renderArt(draw) {
  const canvas = document.createElement("canvas");
  canvas.width = 1280;
  canvas.height = 800;
  const c = canvas.getContext("2d");
  let seed = 557;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  function grad(x, y, X, Y, ...colors) {
    const g = c.createLinearGradient(x, y, X, Y);
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
    return g;
  }
  function rect(color, x = 0, y = 0, w = 1280, h = 800) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }
  function path(color, d) {
    c.fillStyle = color;
    c.fill(new Path2D(d));
  }
  function disk(color, x, y, r) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  }
  draw({ c, canvas, rand, grad, rect, path, disk });
  const frame = c.getImageData(0, 0, 1280, 800);
  for (let i = 0; i < frame.data.length; i += 4) {
    const n = (rand() + rand() - 1) * 18;
    for (let k = 0; k < 3; k++) frame.data[i + k] += n;
  }
  c.putImageData(frame, 0, 0);
  return canvas.toDataURL("image/jpeg", 0.94);
}
const frameStyle = {
  position: "relative",
  width: "min(100%, calc((100dvh - 32px) * 1.6), 960px)",
  aspectRatio: "1.6",
  overflow: "hidden",
  borderRadius: 14,
  background: "#17191e",
  isolation: "isolate",
};
const bar = {
  position: "absolute",
  bottom: 14,
  right: 14,
  display: "flex",
  alignItems: "center",
  gap: 9,
  padding: "7px 13px",
  borderRadius: 30,
  color: "white",
  background: "rgba(15,16,21,.58)",
  backdropFilter: "blur(16px)",
  boxShadow: "inset 0 0 0 1px #ffffff26",
  font: "12px/18px system-ui",
  cursor: "pointer",
};
function Replay() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 8a7 7 0 1 1 1 6M3 3v5h5" />
    </svg>
  );
}
function ridge({ c, rand }, color, base, tilt, phase, amp) {
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(0, 800);
  let jag = 0;
  for (let x = 0; x <= 1280; x++) {
    jag = jag * 0.96 + rand() * 4 - 2;
    c.lineTo(
      x,
      base +
        tilt * x +
        jag +
        amp *
          (Math.sin(x / 150 + phase) +
            0.38 * Math.sin(x / 57 + phase) +
            0.12 * Math.sin(x / 19)),
    );
  }
  c.lineTo(1280, 800);
  c.fill();
}
function lake(a) {
  const { c, canvas, rect, disk, grad, rand, path } = a;
  rect(grad(0, 0, 0, 482, "#385461", "#e3c3af", "#fff0ce"));
  disk("#fff8db", 781, 231, 66);
  ridge(a, "#be999188", 314, 0.015, 2, 45);
  ridge(a, grad(0, 288, 0, 438, "#816d75", "#ead2b9"), 205, 0.23, 1, 40);
  ridge(a, grad(0, 228, 0, 465, "#465565", "#dbbfb0"), 584, -0.29, 4, 46);
  ridge(a, grad(0, 290, 0, 470, "#193744", "#9a9f9a"), 295, 0.27, 5, 30);
  ridge(a, "#16333b", 693, -0.29, 3, 28);
  c.save();
  c.translate(0, 970);
  c.scale(1, -1);
  c.drawImage(canvas, 0, 0, 1280, 485, 0, 0, 1280, 485);
  c.restore();
  rect(grad(0, 485, 0, 800, "#94958733", "#092739d9"), 0, 485);
  for (let i = 0; i < 3400; i++)
    rect("#fff7d021", rand() * 1280, 485 + rand() * 315, rand() * 66, 1);
  for (let i = 0; i < 400; i++)
    rect(
      "#ffebbe77",
      781 + (rand() + rand() - 1) * 95,
      485 + rand() * 315,
      rand() * 19,
      1,
    );
  path(
    "#142733",
    "M540 576Q583 585 638 574L624 586H554ZM586 573V489L553 573ZM591 572V514L611 572Z",
  );
  path("#24344066", "M554 591H621L588 642Z");
}
export default function Index() {
  const src = useMemo(() => renderArt(lake), []);
  const [step, setStep] = useState(0),
    [running, run] = useState(true);
  const noise = useRef(null);
  useEffect(() => {
    if (!running) return;
    const ctx = noise.current.getContext("2d"),
      pixels = ctx.createImageData(800, 500);
    const timer = setInterval(() => {
      for (let i = 0; i < pixels.data.length; i += 4) {
        pixels.data[i] =
          pixels.data[i + 1] =
          pixels.data[i + 2] =
            Math.random() * 255;
        pixels.data[i + 3] = 255;
      }
      ctx.putImageData(pixels, 0, 0);
      setStep((s) => Math.min(30, s + 1));
    }, 150);
    return () => clearInterval(timer);
  }, [running]);
  useEffect(() => {
    if (step === 30) run(false);
  }, [step]);
  const amount = 1 - step / 30;
  return (
    <div style={frameStyle}>
      <img
        src={src}
        alt="晨雾中的山湖与孤帆"
        style={{
          width: "100%",
          transform: "scale(1.09)",
          filter: "blur(" + amount ** 2 * 18 + "px)",
          transition: "filter .18s linear",
        }}
      />
      <canvas
        ref={noise}
        width="800"
        height="500"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          opacity: amount * 0.68,
          transition: "opacity .16s linear",
        }}
      />
      <div style={{ ...bar, cursor: "default", fontFamily: "monospace" }}>
        Step {step}/30
        <button
          style={{
            cursor: "pointer",
            display: "flex",
            gap: 6,
            alignItems: "center",
            borderLeft: "1px solid #ffffff42",
            paddingLeft: 10,
          }}
          onClick={() => {
            if (!running) setStep(0);
            run(!running);
          }}
        >
          {running ? (
            <>
              <span
                style={{
                  background: "white",
                  width: 9,
                  height: 9,
                  borderRadius: 2,
                }}
              />
              停止
            </>
          ) : (
            <>
              <Replay />
              重播
            </>
          )}
        </button>
      </div>
    </div>
  );
}
