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

function stillLife({ rect, path, disk, c, grad, rand }) {
  rect(grad(0, 0, 1280, 500, "#fbe3b9", "#dda780", "#974835"));
  path("#532e3890", "M0 0H1280V126H964L181 670H0V592L836 0H688L0 496Z");
  rect(grad(0, 565, 0, 800, "#bc7954", "#ffdaaa"), 0, 565);
  path("#733e39aa", "M707 591L1065 565H1280V686L710 652Z");
  function oval(x, y, w, h, color) {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, y, w, h, 0, 0, 7);
    c.fill();
  }
  oval(683, 621, 218, 33, "#50292899");
  path(
    grad(451, 0, 799, 0, "#e6b883", "#fff3cd", "#f2c091", "#975745", "#5d332f"),
    "M552 173H689V283C689 349 803 337 803 474Q803 576 724 616Q620 645 516 616Q437 563 437 474C437 337 552 349 552 283Z",
  );
  oval(620, 173, 69, 12, "#ffe7bd");
  oval(620, 173, 60, 8, "#64352c");
  oval(909, 665, 181, 25, "#623331aa");
  const g = c.createRadialGradient(778, 516, 4, 829, 570, 111);
  g.addColorStop(0, "#ffb655");
  g.addColorStop(0.49, "#dd5424");
  g.addColorStop(1, "#701e1d");
  disk(g, 829, 570, 111);
  path("#3e402a", "M825 465Q855 381 975 400Q925 472 825 465");
  path("#756238", "M825 465Q855 381 975 400Z");
}
const tones = ["#885aff", "#25bbaa", "#ed4b77"];
export default function Index() {
  const src = useMemo(() => renderArt(stillLife), []);
  const [tone, setTone] = useState(0),
    [preview, setPreview] = useState(false);
  const mask = useRef(null),
    cursor = useRef(null),
    last = useRef(null);
  function paint(e) {
    const el = e.currentTarget,
      b = el.getBoundingClientRect(),
      scale = 1280 / b.width;
    const x = (e.clientX - b.left) * scale,
      y = (e.clientY - b.top) * scale;
    Object.assign(cursor.current.style, {
      display: "block",
      left: x / 12.8 + "%",
      top: y / 8 + "%",
    });
    if (!el.hasPointerCapture(e.pointerId)) return;
    const ctx = el.getContext("2d"),
      p = last.current || { x, y };
    ctx.filter = "blur(9px)";
    ctx.lineWidth = 96;
    ctx.lineCap = "round";
    ctx.strokeStyle = tones[tone];
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(x + 0.01, y);
    ctx.stroke();
    last.current = { x, y };
  }
  function tint(i) {
    setTone(i);
    const ctx = mask.current.getContext("2d");
    ctx.save();
    ctx.filter = "none";
    ctx.globalCompositeOperation = "source-in";
    ctx.fillStyle = tones[i];
    ctx.fillRect(0, 0, 1280, 800);
    ctx.restore();
  }
  return (
    <div style={frameStyle}>
      <img
        draggable={false}
        src={src}
        alt="斜阳里的陶瓶与橙子"
        style={{ width: "100%" }}
      />
      <canvas
        ref={mask}
        width="1280"
        height="800"
        aria-label="涂抹遮罩"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          cursor: "none",
          touchAction: "none",
          opacity: preview ? 1 : 0.57,
          mixBlendMode: preview ? "color" : "normal",
        }}
        onPointerDown={(e) => {
          setPreview(false);
          last.current = null;
          e.currentTarget.setPointerCapture(e.pointerId);
          paint(e);
        }}
        onPointerMove={paint}
        onPointerLeave={() => (cursor.current.style.display = "none")}
      />
      <div
        ref={cursor}
        style={{
          position: "absolute",
          pointerEvents: "none",
          left: "65%",
          top: "71%",
          transform: "translate(-50%,-50%)",
          width: "7.5%",
          aspectRatio: 1,
          border: "1.5px solid white",
          background: tones[tone] + "38",
          boxShadow: "0 0 4px #0006",
          borderRadius: "50%",
        }}
      />
      <div
        style={{
          ...bar,
          right: "50%",
          transform: "translateX(50%)",
          whiteSpace: "nowrap",
          cursor: "default",
        }}
      >
        {tones.map((t, i) => (
          <button
            key={i}
            aria-pressed={tone === i}
            aria-label={["靛紫", "青绿", "玫红"][i]}
            onClick={() => tint(i)}
            style={{
              cursor: "pointer",
              background: t,
              width: 14,
              height: 14,
              borderRadius: 20,
              outline: i === tone ? "1px solid white" : "none",
              outlineOffset: 2,
            }}
          />
        ))}
        <button
          style={{
            cursor: "pointer",
            borderLeft: "1px solid #ffffff44",
            paddingLeft: 10,
          }}
          onClick={() => {
            mask.current.getContext("2d").clearRect(0, 0, 1280, 800);
            setPreview(false);
          }}
        >
          清除遮罩
        </button>
        <button
          style={{ cursor: "pointer" }}
          onClick={() => setPreview(!preview)}
        >
          {preview ? "返回遮罩" : "预览换色"}
        </button>
      </div>
    </div>
  );
}
