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

import { Volume2, VolumeX, Play, Pause } from "lucide-react";
export default function MediaVolumeScrubPill() {
  const [volume, set] = useState(65),
    last = useRef(65),
    [playing, toggle] = useState(true),
    [t, tick] = useState(43),
    canvas = useRef(null);
  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => tick((v) => (v + 1) % 162), 1000);
    return () => clearInterval(id);
  }, [playing]);
  useEffect(() => {
    const c = canvas.current.getContext("2d");
    let id;
    function draw(ms) {
      c.clearRect(0, 0, 960, 540);
      const gradient = c.createLinearGradient(0, 0, 960, 0);
      ["#378cff00", "#5997ff", "#81fff1", "#a687ff", "#986eff00"].forEach(
        (s, i) => gradient.addColorStop(i / 4, s),
      );
      c.strokeStyle = gradient;
      for (let j = 0; j < 68; j++) {
        c.beginPath();
        c.globalAlpha = 0.13 + j * 0.002;
        for (let i = 0; i <= 960; i += 3) {
          const x = i / 960,
            a = ms * 0.00065 + j * 0.024;
          c.lineTo(
            i,
            213 +
              Math.sin(x * Math.PI) ** 2 *
                (0.15 + volume / 82) *
                (90 * Math.sin(x * 10 + a) +
                  47 * Math.sin(x * 17 - a * 2) +
                  23 * Math.sin(x * 25 + j * 0.054)),
          );
        }
        c.stroke();
      }
      if (playing) id = requestAnimationFrame(draw);
    }
    draw(performance.now());
    return () => cancelAnimationFrame(id);
  }, [playing, volume]);
  function change(v) {
    if (v) last.current = v;
    set(v);
  }
  return (
    <section
      style={{
        ...frame,
        background:
          "radial-gradient(ellipse at 48% 40%,#143745,transparent 53%),radial-gradient(ellipse at 80% 47%,#251a42,transparent 50%),#050811",
      }}
    >
      <canvas ref={canvas} width="960" height="540" style={fill} />
      <style>
        {
          ".soundPill input{width:0;opacity:0;transition:width .28s,opacity .2s;accent-color:#94f8ed;cursor:pointer}.soundPill:is(:hover,:focus-within) input{width:min(19vw,112px);opacity:1}.soundPill button{cursor:pointer;display:grid;place-items:center;width:36px;height:36px;flex:none}"
        }
      </style>
      <div
        style={{
          ...row,
          position: "absolute",
          bottom: "7%",
          left: "5%",
          right: "5%",
          justifyContent: "space-between",
          border: "1px solid #ffffff24",
          borderRadius: 32,
          padding: "7px 14px",
          background: "#ffffff0d",
          backdropFilter: "blur(22px)",
          fontSize: 12,
        }}
      >
        <div style={{ ...row, gap: 7 }}>
          <button
            style={{ cursor: "pointer" }}
            onClick={() => toggle(!playing)}
            aria-label={playing ? "暂停" : "播放"}
          >
            {playing ? (
              <Pause size={15} fill="white" />
            ) : (
              <Play size={15} fill="white" />
            )}
          </button>
          {time(t)}
        </div>
        <div
          className="soundPill"
          style={{
            ...row,
            gap: 0,
            background: "#cefff51c",
            color: "#adfff2",
            borderRadius: 30,
            padding: "0 8px",
          }}
        >
          <button
            aria-label={volume ? "静音" : "取消静音"}
            onClick={() => change(volume ? 0 : last.current)}
          >
            {volume ? <Volume2 size={21} /> : <VolumeX size={21} />}
          </button>
          <input
            type="range"
            aria-label="音量"
            value={volume}
            onChange={(e) => change(+e.target.value)}
          />
        </div>
        <output style={{ width: 55, textAlign: "right", color: "#bfeae8" }}>
          {volume ? volume + "%" : "已静音"}
        </output>
      </div>
    </section>
  );
}
