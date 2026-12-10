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
    setIsVisible(true);
    const colorTimeout = setTimeout(() => {
      setShowColor(true);
    }, colorRevealDelay);
    return () => clearTimeout(colorTimeout);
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
    <div className="relative h-[170px] w-[320px] max-w-full select-none overflow-hidden rounded-2xl bg-slate-100">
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
            alt={`Pixel image piece ${index + 1}`}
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
export default function Demo() {
  const [n, setN] = React.useState(0);
  return (
    <button
      type="button"
      aria-label="点击重播几何画幅的网格显影。"
      className="w-[320px] max-w-full cursor-pointer"
      onClick={() => setN((v) => v + 1)}
    >
      <style>{""}</style>
      <PixelImage
        key={n}
        src="data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%20320%20170%22%3E%3Crect%20width%3D%22320%22%20height%3D%22170%22%20fill%3D%22%23cde8ff%22/%3E%3Ccircle%20cx%3D%22233%22%20cy%3D%2250%22%20r%3D%2232%22%20fill%3D%22%23ffba91%22/%3E%3Cpath%20d%3D%22M0%20152L110%2042%20240%20170H0%22%20fill%3D%22%239795ea%22/%3E%3Cpath%20d%3D%22M70%20170L211%2080%20320%20147V170%22%20fill%3D%22%234456a2%22/%3E%3Cpath%20d%3D%22M0%20142Q100%20112%20200%20147T320%20128V170H0%22%20fill%3D%22%2379c9ee%22/%3E%3C/svg%3E"
      />
    </button>
  );
}
