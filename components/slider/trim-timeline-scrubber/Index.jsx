import React, { useRef, useState, useEffect } from "react";
const time = (s) =>
  [Math.floor(s / 60), Math.floor(s % 60)]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
const Landscape = React.memo(function Landscape({ p }) {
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
});
const minimum = 0;
const maximum = 20;

export default function TrimTimelineScrubber() {
  const track = useRef(null);
  const active = useRef(null);
  const [values, setValues] = useState([2, 18]);

  function update(index, next) {
    setValues((current) => {
      const lower = index === 1 ? current[0] + 1 : minimum;
      const upper =
        index === 0 && current.length === 2 ? current[1] - 1 : maximum;
      return current.map((value, n) =>
        n === index ? Math.max(lower, Math.min(upper, next)) : value,
      );
    });
  }

  function position(event) {
    const box = track.current.getBoundingClientRect();
    return Math.round(
      minimum + ((maximum - minimum) * (event.clientX - box.left)) / box.width,
    );
  }

  function start(event) {
    if (!event.isPrimary || event.button !== 0) return;
    const next = position(event);
    const handle = event.target.closest("[data-index]");
    const index = handle
      ? Number(handle.dataset.index)
      : Math.abs(next - values[0]) <= Math.abs(next - values[1])
        ? 0
        : 1;
    active.current = index;
    track.current.querySelectorAll('[role="slider"]')[index].focus();
    track.current.setPointerCapture(event.pointerId);
    update(index, next);
  }

  function move(event) {
    if (!event.isPrimary || active.current === null) return;
    update(active.current, position(event));
  }

  function end() {
    active.current = null;
  }

  function key(event, index) {
    const delta = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[
      event.key
    ];
    if (!delta) return;
    event.preventDefault();
    update(index, values[index] + delta);
  }

  const percent = values.map(
    (value) => ((value - minimum) * 100) / (maximum - minimum),
  );

  const gold = "#ffbf42";
  return (
    <section
      style={{
        width: "min(100%,640px)",
        background: "#14161a",
        boxShadow: "inset 0 1px #ffffff28,0 18px 38px #0006",
        border: "1px solid #ffffff10",
        borderRadius: 20,
        padding: 24,
        color: "white",
        font: "500 14px ui-monospace,monospace",
        fontVariantNumeric: "tabular-nums",
      }}
    >
      <header
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <span>
          {time(values[0])} <span style={{ color: "#717783" }}> — </span>{" "}
          {time(values[1])}
        </span>
        <output
          style={{
            color: gold,
            background: "#ffbf4218",
            borderRadius: 20,
            padding: "5px 11px",
            fontSize: 12,
          }}
        >
          时长 {time(values[1] - values[0])}
        </output>
      </header>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "end",
          height: 28,
          marginBottom: 9,
        }}
      >
        {Array.from({ length: 81 }, (_, i) => (
          <i
            key={i}
            style={{
              height: i % 4 ? 4 : 9,
              width: 1,
              background: i % 4 ? "#484b52" : "#999ca3",
            }}
          />
        ))}
      </div>
      <div
        ref={track}
        style={{
          position: "relative",
          height: 76,
          touchAction: "none",
          cursor: "crosshair",
        }}
        onPointerDown={start}
        onPointerMove={move}
        onLostPointerCapture={end}
      >
        <div
          style={{
            display: "grid",
            height: "100%",
            gridTemplateColumns: "repeat(8,1fr)",
            gap: 1,
            overflow: "hidden",
            borderRadius: 8,
          }}
        >
          {Array.from({ length: 8 }, (_, i) => (
            <div key={i} style={{ minWidth: 0, height: 76 }}>
              <Landscape p={i / 9} />
            </div>
          ))}
        </div>
        <div
          style={{
            position: "absolute",
            inset: 0,
            overflow: "hidden",
            borderRadius: 8,
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: "0 " + (100 - percent[1]) + "% 0 " + percent[0] + "%",
              border: "3px solid " + gold,
              boxShadow: "0 0 0 700px #04060ac9",
            }}
          />
        </div>
        {values.map((v, i) => (
          <div
            key={i}
            role="slider"
            data-index={i}
            aria-label={i ? "结束" : "开始"}
            aria-valuenow={v}
            aria-valuemin={i ? values[0] + 1 : 0}
            aria-valuemax={i ? 20 : values[1] - 1}
            tabIndex={0}
            onKeyDown={(e) => key(e, i)}
            style={{
              position: "absolute",
              left: percent[i] + "%",
              top: 0,
              transform: "translateX(-50%)",
              display: "grid",
              placeItems: "center",
              height: "100%",
              width: 16,
              background: gold,
              borderRadius: 5,
              cursor: "ew-resize",
              boxShadow: "inset 0 1px #ffe29d,0 2px 6px #0004",
            }}
          >
            <i
              style={{
                height: 26,
                width: 3,
                borderRadius: 4,
                background: "#372608",
              }}
            />
          </div>
        ))}
      </div>
    </section>
  );
}
