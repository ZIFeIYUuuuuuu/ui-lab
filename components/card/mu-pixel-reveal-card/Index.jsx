/*
MIT License

Copyright (c) Magic UI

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
import React from "react";
import { useEffect, useMemo, useState } from "react";
import { cn } from "../../_shared/cn.js";
const DEFAULT_GRIDS = {
  "6x4": { rows: 4, cols: 6 },
  "8x8": { rows: 8, cols: 8 },
  "8x3": { rows: 3, cols: 8 },
  "4x6": { rows: 6, cols: 4 },
  "3x8": { rows: 8, cols: 3 },
};
export const PixelImage = ({
  src,
  grid = "6x4",
  grayscaleAnimation = true,
  pixelFadeInDuration = 1e3,
  maxAnimationDelay = 1200,
  colorRevealDelay = 1300,
  customGrid,
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [showColor, setShowColor] = useState(false);
  const MIN_GRID = 1;
  const MAX_GRID = 16;
  const [delaySeeds] = useState(() =>
    Array.from({ length: MAX_GRID * MAX_GRID }, () => Math.random()),
  );
  const { rows, cols } = useMemo(() => {
    const isValidGrid = (grid2) => {
      if (!grid2) return false;
      const { rows: rows2, cols: cols2 } = grid2;
      return (
        Number.isInteger(rows2) &&
        Number.isInteger(cols2) &&
        rows2 >= MIN_GRID &&
        cols2 >= MIN_GRID &&
        rows2 <= MAX_GRID &&
        cols2 <= MAX_GRID
      );
    };
    return isValidGrid(customGrid) ? customGrid : DEFAULT_GRIDS[grid];
  }, [customGrid, grid]);
  useEffect(() => {
    const start = requestAnimationFrame(() =>
      requestAnimationFrame(() => setIsVisible(true)),
    );
    const colorTimeout = setTimeout(() => {
      setShowColor(true);
    }, colorRevealDelay);
    return () => {
      cancelAnimationFrame(start);
      clearTimeout(colorTimeout);
    };
  }, [colorRevealDelay]);
  const pieces = useMemo(() => {
    const total = rows * cols;
    return Array.from({ length: total }, (_, index) => {
      const row = Math.floor(index / cols);
      const col = index % cols;
      const clipPath = `polygon(
        ${col * (100 / cols)}% ${row * (100 / rows)}%,
        ${(col + 1) * (100 / cols)}% ${row * (100 / rows)}%,
        ${(col + 1) * (100 / cols)}% ${(row + 1) * (100 / rows)}%,
        ${col * (100 / cols)}% ${(row + 1) * (100 / rows)}%
      )`;
      const delay = delaySeeds[index] * maxAnimationDelay;
      return {
        clipPath,
        delay,
      };
    });
  }, [rows, cols, maxAnimationDelay, delaySeeds]);
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: "url(" + src + ")",
          backgroundSize: "cover",
          backgroundPosition: "center",
          opacity: isVisible ? 1 : 0,
          transition:
            "opacity 200ms " +
            Math.max(
              colorRevealDelay + pixelFadeInDuration,
              maxAnimationDelay + pixelFadeInDuration,
            ) +
            "ms",
        }}
      />
      {pieces.map((piece, index) => (
        <div
          key={index}
          className={cn(
            "absolute inset-0 transition-all ease-out",
            isVisible ? "opacity-100" : "opacity-0",
          )}
          style={{
            clipPath: piece.clipPath,
            transitionDelay: `${piece.delay}ms`,
            transitionDuration: `${pixelFadeInDuration}ms`,
          }}
        >
          <img
            src={src}
            alt=""
            className={cn(
              "size-full object-cover",
              grayscaleAnimation && (showColor ? "grayscale-0" : "grayscale"),
            )}
            style={{
              transition: grayscaleAnimation
                ? `filter ${pixelFadeInDuration}ms cubic-bezier(0.4, 0, 0.2, 1)`
                : "none",
            }}
            draggable={false}
          />
        </div>
      ))}
    </div>
  );
};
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
function dusk({ c, canvas, grad, rect, path, rand }) {
  rect(grad(0, 0, 0, 515, "#222237", "#80505a", "#ed8652", "#ffda87"));
  for (let i = 0; i < 200; i++)
    rect("#fff6cf88", rand() * 1280, rand() * 205, 2, 1);
  path("#a3524299", "M0 410Q160 374 332 440T700 455L1280 413V522H0");
  path("#542f31", "M0 428Q320 473 618 461T1280 458V520H0");
  rect("#13121c", 365, 470, 915, 44);
  path("#16141d", "M540 470V232L927 110V470Z");
  path(
    grad(927, 0, 1280, 0, "#9f4931", "#452531"),
    "M927 110L1280 210V470H927",
  );
  rect("#f69144", 925, 111, 2, 359);
  rect(
    grad(0, 354, 0, 469, "#60272a", "#ff953b", "#ffe697"),
    591,
    354,
    282,
    116,
  );
  for (let i = 0; i < 8; i++) rect("#2c1920", 608 + i * 36, 354, 4, 116);
  path("#100f17", "M390 332L867 287L918 350H390Z");
  rect("#100f17", 411, 348, 7, 122);
  for (let i = 0; i < 6; i++)
    rect("#110f17", 315 - i * 31, 480 + i * 6, 360, 6);
  c.save();
  c.translate(0, 1028);
  c.scale(1, -1);
  c.drawImage(canvas, 0, 0, 1280, 514, 0, 0, 1280, 514);
  c.restore();
  for (let y = 514; y < 800; y++) {
    let shift = (rand() - 0.5) * (y - 500) * 0.27;
    c.drawImage(canvas, 0, y, 1280, 1, shift, y, 1280, 1);
  }
  rect(grad(0, 514, 0, 800, "#24101d44", "#101125bd"), 0, 514);
  for (let i = 0; i < 2600; i++)
    rect(
      rand() > 0.5 ? "#ffbe751e" : "#120e2055",
      rand() * 1280,
      514 + rand() * 286,
      rand() * 80,
      rand() * 2,
    );
}
export default function Demo() {
  const [n, setN] = useState(0);
  const src = useMemo(() => renderArt(dusk), []);
  return (
    <div style={frameStyle} role="group" aria-label="暮色水岸">
      <PixelImage key={n} src={src} customGrid={{ rows: 6, cols: 10 }} />
      <button style={bar} onClick={() => setN(n + 1)}>
        <Replay />
        重播
      </button>
    </div>
  );
}
