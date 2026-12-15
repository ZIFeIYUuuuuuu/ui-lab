import React, { useRef, useState, useEffect } from "react";
const time = (s) =>
  [Math.floor(s / 60), Math.floor(s % 60)]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
const frame = {
  position: "relative",
  width: "min(100%, 150vh, 680px)",
  aspectRatio: "16/9",
  overflow: "hidden",
  borderRadius: 18,
  color: "white",
  background: "#060b12",
  boxShadow: "0 15px 35px #0005",
  font: "500 13px system-ui",
  fontVariantNumeric: "tabular-nums",
};
const fill = { position: "absolute", inset: 0, width: "100%", height: "100%" };
const row = { display: "flex", alignItems: "center", gap: 12 };
function Landscape({ p }) {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current.getContext("2d"),
      w = 960,
      h = 540;
    let seed = 743;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const phase = p * Math.PI * 2,
      x = 480 + 255 * Math.sin(phase),
      y = 202 + 61 * Math.cos(phase);
    const hue = 202 + 37 * Math.cos(phase);
    const sky = c.createLinearGradient(0, 0, 0, 345);
    sky.addColorStop(0, "hsl(" + hue + " 52% 12%)");
    sky.addColorStop(0.42, "hsl(" + hue + " 36% 49%)");
    sky.addColorStop(0.83, "hsl(" + (23 + 16 * Math.sin(phase)) + " 94% 71%)");
    sky.addColorStop(1, "#ffe193");
    c.fillStyle = sky;
    c.fillRect(0, 0, w, h);
    const glow = c.createRadialGradient(x, y, 32, x, y, 330);
    glow.addColorStop(0, "#ffcc74");
    glow.addColorStop(0.45, "#ff834580");
    glow.addColorStop(1, "#fb695000");
    c.fillStyle = glow;
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#fffad7";
    c.beginPath();
    c.arc(x, y, 36, 0, 7);
    c.fill();
    for (let i = 0; i < 400; i++) {
      c.fillStyle = "#ffebd813";
      c.fillRect(random() * w, random() * 245, random() * 110, random() * 1.6);
    }
    for (let k = 0; k < 6; k++) {
      c.fillStyle = [
        "#a7616088",
        "#92515d9c",
        "#553747bb",
        "#263040de",
        "#102333",
        "#061320",
      ][k];
      let noise = 0;
      for (let i = 0; i < w; i++) {
        let a = i + p * (280 + k * 125) + k * 710;
        noise = noise * 0.94 + random() * 4 - 2;
        let top =
          213 +
          k * 25 +
          Math.sin(a * 0.009) * 39 +
          Math.sin(a * 0.023) * 12 +
          Math.sin(a * 0.057) * 4 +
          noise -
          Math.abs(i - 480) * 0.13;
        c.fillRect(i, Math.floor(top), 1, 400);
      }
    }
    for (let i = 0; i < 194; i++) {
      let d = random() * i * 0.14;
      c.drawImage(
        ref.current,
        0,
        345 - i * 0.89,
        960,
        1,
        -d,
        346 + i,
        960 + 2 * d,
        1,
      );
      c.fillStyle = "rgba(4,19,34," + (0.2 + i / 300) + ")";
      c.fillRect(0, 346 + i, w, 1);
      c.fillStyle = "#ffd39755";
      c.fillRect(x + (random() - 0.5) * (45 + i), 346 + i, random() * 34, 1);
    }
    for (let i = 0; i < 26000; i++) {
      c.fillStyle = random() > 0.5 ? "#fff1" : "#0001";
      c.fillRect(random() * 960, random() * 540, 1, 1);
    }
  }, [p]);
  return (
    <canvas
      ref={ref}
      width="960"
      height="540"
      style={{ width: "100%", height: "100%", objectFit: "cover" }}
    />
  );
}
export default function VideoHoverFrameScrubber() {
  const [pos, seek] = useState(84),
    [preview, show] = useState(null);
  function point(e) {
    const b = e.currentTarget.getBoundingClientRect();
    show(
      Math.round(
        180 *
          Math.max(0, Math.min(1, (e.clientX - b.left - 6) / (b.width - 12))),
      ),
    );
  }
  return (
    <section style={frame}>
      <Landscape p={pos / 180} />
      <div
        style={{
          position: "absolute",
          inset: "auto 0 0",
          padding: "52px 20px 10px",
          background: "linear-gradient(transparent,#03060df5)",
        }}
      >
        <div style={{ ...row, justifyContent: "space-between" }}>
          <span>{time(pos)}</span>
          <span style={{ opacity: 0.65 }}>03:00</span>
        </div>
        <div style={{ position: "relative", height: 28 }}>
          {preview !== null && (
            <figure
              style={{
                position: "absolute",
                pointerEvents: "none",
                bottom: 38,
                width: 136,
                left: "clamp(68px," + preview / 1.8 + "%,100% - 68px)",
                transform: "translateX(-50%)",
                border: "2px solid #fff",
                overflow: "hidden",
                borderRadius: 10,
                boxShadow: "0 6px 24px #0009",
              }}
            >
              <Landscape p={preview / 180} />
              <figcaption
                style={{
                  position: "absolute",
                  bottom: 4,
                  left: "50%",
                  transform: "translateX(-50%)",
                  background: "#000a",
                  padding: "2px 6px",
                  borderRadius: 5,
                  fontSize: 11,
                }}
              >
                {time(preview)}
              </figcaption>
            </figure>
          )}
          <style>
            {
              ".filmSeek::-webkit-slider-thumb{appearance:none;background:white;width:12px;height:12px;border-radius:50%;box-shadow:0 1px 6px #0008}"
            }
          </style>
          <input
            className="filmSeek"
            type="range"
            aria-label="播放进度"
            min="0"
            max="180"
            value={pos}
            onChange={(e) => seek(+e.target.value)}
            onPointerMove={point}
            onPointerEnter={point}
            onPointerLeave={() => show(null)}
            onPointerDown={point}
            style={{
              ...fill,
              appearance: "none",
              cursor: "pointer",
              background:
                "linear-gradient(to right,white " +
                pos / 1.8 +
                "%,#ffffff50 0) center/100% 3px no-repeat",
            }}
          />
        </div>
      </div>
    </section>
  );
}
