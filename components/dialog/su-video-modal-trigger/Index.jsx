/*MIT License

Copyright (c) 2024 Eduardo Calvo

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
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

import { Play, Pause, X } from "lucide-react";
function City({ playing = false, position, still }) {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current.getContext("2d");
    let seed = 33,
      id,
      last = 0;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const grain = document.createElement("canvas");
    grain.width = 960;
    grain.height = 540;
    const g = grain.getContext("2d");
    for (let i = 0; i < 110000; i++) {
      g.fillStyle = random() > 0.5 ? "#fff1" : "#0002";
      g.fillRect(random() * 960, random() * 540, 1, 1);
    }
    function draw(ms) {
      if (playing) id = requestAnimationFrame(draw);
      if (ms - last < 32 && last) return;
      last = ms;
      seed = 313;
      const t = position.current;
      const sky = c.createRadialGradient(588, 284, 10, 550, 265, 482);
      ["#ffefae", "#ff8b39", "#b4502a", "#23515a", "#07141c"].forEach((v, i) =>
        sky.addColorStop(i / 4, v),
      );
      c.fillStyle = sky;
      c.fillRect(0, 0, 960, 540);
      c.fillStyle = "#ffdf91";
      c.beginPath();
      c.arc(601, 225 + 24 * Math.sin(t * 0.23), 82, 0, 7);
      c.fill();
      for (let k = 0; k < 3; k++) {
        for (let i = -1; i < 16; i++) {
          const x = i * 76 - ((t * (3 + k * 3)) % 76);
          const y = 329 - random() * 108 + k * 17;
          c.fillStyle = ["#672e2a55", "#461f2066", "#1a2229aa"][k];
          c.fillRect(x, y, 65, 400 - y);
        }
      }
      for (const side of [-1, 1]) {
        c.save();
        c.translate(side === 1 ? 0 : 960, 0);
        c.scale(side, 1);
        for (let i = 0; i < 6; i++) {
          let x =
              385 - i * 58 + (side === 1 ? 46 : 0) + 9 * Math.sin(t * 0.25 + i),
            y = 184 - i * 63 + random() * 58;
          c.fillStyle = [
            "#423338",
            "#233238",
            "#0d252e",
            "#091e29",
            "#05131c",
            "#030e17",
          ][i];
          c.fillRect(x - 144, y, 144, 400 - y);
          c.fillStyle = "#ff9b58";
          c.fillRect(x - 2, y, 2, 400 - y);
          for (let j = y + 5; j < 400; j += 7) {
            c.fillStyle = random() > 0.95 ? "#70edff99" : "#43657644";
            c.fillRect(x - 143, j, 138, 1);
            for (let m = 0; m < 9; m++) {
              if (random() > 0.81) {
                c.fillStyle = random() > 0.45 ? "#ffae64aa" : "#89efffaa";
                c.fillRect(x - m * 14 - 12, j, random() * 9, 2);
              }
            }
          }
          if (i === 3 || i === 5) {
            c.shadowColor = "#00eaff";
            c.shadowBlur = 17;
            c.fillStyle = "#76f6ff";
            c.fillRect(x - 21, y + 9, 4, 220);
            c.shadowBlur = 0;
          }
        }
        c.restore();
      }
      for (let i = 0; i < 140; i++) {
        let d =
          (random() - 0.5) * i * 0.26 + Math.sin(i * 0.5 + t * 3) * i * 0.045;
        c.drawImage(ref.current, 0, 399 - i * 2, 960, 1, d, 400 + i, 960, 1);
        c.fillStyle = "rgba(1,13,21," + (0.2 + random() * 0.52) + ")";
        c.fillRect(0, 400 + i, 960, 1);
      }
      c.fillStyle = "#071118";
      c.beginPath();
      c.arc(583, 363, 5, 0, 7);
      c.fill();
      c.fillRect(576, 369, 14, 21);
      c.fillRect(577, 390, 4, 16);
      c.fillRect(585, 390, 4, 16);
      for (let i = 0; i < 200; i++) {
        c.fillStyle = "#ffcf8688";
        c.fillRect(
          (random() * 960 + t * 18) % 960,
          (random() * 540 + t * 6) % 540,
          2,
          1,
        );
      }
      c.drawImage(grain, 0, 0);
    }
    draw(0);
    return () => cancelAnimationFrame(id);
  }, [playing, position, still]);
  return <canvas ref={ref} width="960" height="540" style={fill} />;
}
export default function VideoModal() {
  const dialog = useRef(null),
    position = useRef(0),
    cover = useRef(0);
  const [playing, set] = useState(false),
    [elapsed, update] = useState(0),
    [open, show] = useState(false);
  useEffect(() => {
    if (!playing) return;
    let previous = performance.now(),
      id;
    function run(now) {
      position.current = Math.min(
        102,
        position.current + (now - previous) / 1000,
      );
      previous = now;
      update(position.current);
      if (position.current >= 102) set(false);
      else id = requestAnimationFrame(run);
    }
    id = requestAnimationFrame(run);
    return () => cancelAnimationFrame(id);
  }, [playing]);
  const glass = {
    display: "grid",
    placeItems: "center",
    background: "#10181d55",
    border: "1px solid #ffffff88",
    borderRadius: "50%",
    backdropFilter: "blur(12px)",
    cursor: "pointer",
  };
  return (
    <>
      <style>
        {
          ".cityCover canvas{transition:transform .8s}.cityCover:hover canvas{transform:scale(1.045)}.cityCover:hover span{animation:pulseCity 2s infinite alternate}@keyframes pulseCity{to{box-shadow:0 0 42px #ffc48999}}.cityFilm::backdrop{background:#000d;backdrop-filter:blur(10px)}.cityFilm[open]{animation:expandCity .32s ease-out}@keyframes expandCity{from{transform:scale(.78);opacity:0}}"
        }
      </style>
      <button
        className="cityCover"
        aria-label="播放影片"
        style={{
          ...frame,
          cursor: "pointer",
          display: "grid",
          placeItems: "center",
        }}
        onClick={() => {
          position.current = 0;
          update(0);
          show(true);
          dialog.current.showModal();
          set(true);
        }}
      >
        <City position={cover} />
        <span
          style={{
            ...glass,
            width: 68,
            height: 68,
            position: "relative",
            paddingLeft: 4,
          }}
        >
          <Play fill="white" size={27} />
        </span>
        <small
          style={{
            position: "absolute",
            bottom: 14,
            right: 14,
            background: "#020405a8",
            padding: "4px 8px",
            fontSize: 12,
            borderRadius: 6,
          }}
        >
          01:42
        </small>
      </button>
      <dialog
        ref={dialog}
        className="cityFilm"
        style={{
          ...frame,
          position: "fixed",
          margin: "auto",
          width: "min(94vw,165vh,1080px)",
          maxWidth: "none",
          maxHeight: "none",
        }}
        onClose={() => {
          show(false);
          set(false);
        }}
      >
        {open && <City still={playing ? null : elapsed} position={position} playing={playing} />}
        <button
          style={{
            ...glass,
            position: "absolute",
            top: 12,
            right: 12,
            width: 32,
            height: 32,
          }}
          aria-label="关闭"
          onClick={() => dialog.current.close()}
        >
          <X size={17} />
        </button>
        <div
          style={{
            ...row,
            position: "absolute",
            inset: "auto 0 0",
            padding: 16,
            background: "linear-gradient(transparent,#000c)",
          }}
        >
          <button
            aria-label={playing ? "暂停" : "播放"}
            style={{ cursor: "pointer" }}
            onClick={() => {
              if (position.current === 102) position.current = 0;
              set(!playing);
            }}
          >
            {playing ? <Pause size={18} /> : <Play size={18} />}
          </button>
          {time(elapsed)}
          <input
            type="range"
            aria-label="影片进度"
            style={{ flex: 1, accentColor: "white", minWidth: 0 }}
            max={102}
            step={0.1}
            value={elapsed}
            onChange={(e) => {
              position.current = +e.target.value;
              update(position.current);
            }}
          />
          01:42
        </div>
      </dialog>
    </>
  );
}
