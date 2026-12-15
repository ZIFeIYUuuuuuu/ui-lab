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
function dunes({ rect, grad, disk, path }) {
  rect(grad(0, 0, 0, 520, "#99463a", "#ffb05b", "#ffe6ac"));
  disk("#fffacb", 372, 287, 117);
  path("#d67838", "M0 375Q260 500 697 393T1280 320V800H0");
  path(
    grad(0, 310, 0, 680, "#ffb847", "#ab3919"),
    "M0 638Q518 552 934 289Q1090 383 1280 379V800H0",
  );
  path(
    grad(974, 310, 1078, 675, "#722126", "#270f22"),
    "M934 289Q1090 383 1280 379V800H248C1252 617 740 517 934 289",
  );
  path(grad(0, 540, 0, 800, "#f98531", "#5d1822"), "M0 542Q362 544 704 800H0");
}
function pool({ rect, grad, path, rand }) {
  rect(grad(0, 0, 0, 580, "#081633", "#0e6487", "#72eceb"));
  path("#0b182d", "M0 0H350V538H0");
  path("#12405b", "M350 0L466 163V538H350");
  path("#06152a", "M1280 30L708 250V549H1280");
  path("#1f8190", "M708 250L635 222V549H708");
  rect("#ff9353", 708, 354, 130, 195);
  rect("#feeab4", 708, 354, 12, 195);
  rect(grad(0, 549, 0, 800, "#267884", "#06122b"), 0, 549);
  path("#091932", "M708 549H1280V800H923");
  path(
    grad(0, 549, 0, 800, "#ffb26b", "#98463600"),
    "M708 549H838L854 800H680",
  );
  for (let i = 0; i < 1800; i++)
    rect("#0920396e", rand() * 1280, 550 + rand() * 250, 80, 2);
}
function canyon(a) {
  const { rect, grad } = a;
  rect(grad(0, 0, 0, 600, "#83979e", "#ffe2bb", "#ffc08e"));
  ridge(a, "#cf8377", 355, -0.1, 1, 83);
  ridge(a, grad(0, 230, 0, 570, "#b04334", "#ffcd92"), 86, 0.55, 3, 76);
  ridge(a, grad(0, 224, 0, 655, "#852636", "#ff9863"), 940, -0.63, 1, 78);
  ridge(a, "#622132", 350, 0.53, 0, 51);
  ridge(a, "#34172a", 1250, -0.65, 3, 45);
}
function rain({ rect, grad, rand, disk, path }) {
  rect(grad(0, 0, 0, 650, "#647084", "#f0dbd6"));
  for (let i = 0; i < 28; i++) {
    let x = rand() * 1280,
      y = rand() * 430 + Math.min(x, 1280 - x) * 0.6;
    rect("#46506877", x, y, 92, 600);
  }
  for (let x of [0, 940]) {
    rect("#172232", x, 0, 340, 800);
    for (let i = 0; i < 60; i++)
      rect(
        "#bddbe566",
        x + Math.floor(rand() * 8) * 40,
        Math.floor(rand() * 24) * 27,
        21,
        9,
      );
  }
  rect("#fa3151", 308, 107, 66, 379);
  rect("#ffbfbf", 355, 107, 8, 379);
  rect(grad(0, 580, 0, 800, "#535966", "#131c30"), 0, 580);
  for (let i = 0; i < 3000; i++)
    rect(
      i % 2 ? "#fb3b5599" : "#e6eaff66",
      (i % 2 ? 341 : 710) + (rand() + rand() - 1) * 154,
      580 + rand() * 220,
      rand() * 61,
      2,
    );
  disk("#111726", 696, 478, 31);
  rect("#111726", 664, 489, 63, 148);
  path("#121529", "M540 459Q692 266 855 459Z");
  for (let i = 0; i < 1300; i++)
    rect("#ffffff35", rand() * 1280, rand() * 800, 1, rand() * 49);
}
export default function Index() {
  const images = useMemo(() => [dunes, pool, canyon, rain].map(renderArt), []);
  const [active, select] = useState(null),
    [round, replay] = useState(0);
  return (
    <div
      style={{ ...frameStyle, background: "transparent" }}
      onKeyDown={(e) => {
        if (e.key === "Escape") select(null);
      }}
    >
      <style>
        {
          "@keyframes quadClear{from{filter:blur(16px);opacity:.28}to{filter:blur(0);opacity:1}}"
        }
      </style>
      {images.map((src, i) => {
        const large = active === i;
        return (
          <button
            key={i}
            aria-label={large ? "返回四格" : "放大 " + (i + 1)}
            disabled={active !== null && !large}
            onClick={() => select(large ? null : i)}
            style={{
              position: "absolute",
              inset: 0,
              cursor: large ? "zoom-out" : "zoom-in",
              zIndex: large ? 2 : 1,
              transformOrigin: "top left",
              transform: large
                ? "none"
                : "translate(" +
                  (i % 2) * 50.6 +
                  "%," +
                  (i > 1 ? 51 : 0) +
                  "%) scale(.494,.49)",
              transition:
                "transform .45s cubic-bezier(.2,.7,.2,1),opacity .32s",
              opacity: active === null || large ? 1 : 0,
              overflow: "hidden",
              borderRadius: large ? 14 : 24,
            }}
          >
            <img
              key={round}
              src={src}
              alt={["暮金沙丘", "极夜回廊", "赤陶山谷", "雨夜霓虹"][i]}
              style={{
                width: "100%",
                animation: "quadClear " + (1.1 + i * 0.38) + "s ease-out both",
              }}
            />
            {large && (
              <span style={{ ...bar, right: "auto", left: 14 }}>
                ← 返回四格
              </span>
            )}
          </button>
        );
      })}
      <button
        aria-label="全部重播"
        style={{ ...bar, zIndex: 3, padding: 9 }}
        onClick={() => {
          select(null);
          replay(round + 1);
        }}
      >
        <Replay />
      </button>
    </div>
  );
}
