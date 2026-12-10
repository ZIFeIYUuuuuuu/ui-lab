/*
MIT License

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
import React from "react";
const cn = (...classes) => classes.filter(Boolean).join(" ");
import { motion, useReducedMotion } from "motion/react";
import { useRef, useState } from "react";
const POSITIONS = [
  { scale: 1, x: 0, y: 0 },
  { scale: 0.95, x: 16, y: 12 },
  { scale: 0.9, x: 32, y: 24 },
];
function PhotoStack({ className, photos, onCycle }) {
  const reduceMotion = useReducedMotion();
  const [order, setOrder] = useState(() => photos.map((_, i) => i));
  const justDragged = useRef(false);
  const [sliding, setSliding] = useState(false);
  const cycle = () => {
    if (sliding) return;
    setSliding(true);
  };
  const finishSlide = () => {
    setSliding(false);
    setOrder((prev) => {
      const next = [...prev.slice(1), prev[0]];
      onCycle?.(next.map((i) => photos[i].id));
      return next;
    });
  };
  return (
    <div className={cn("relative h-40 w-44 select-none", className)}>
      {order.map((photoIndex, pos) => {
        const photo = photos[photoIndex];
        const rest = POSITIONS[Math.min(pos, POSITIONS.length - 1)];
        const isFront = pos === 0;
        return (
          <motion.div
            animate={{
              rotate: pos * 3 - 4,
              scale: rest.scale,
              x: isFront && sliding ? -110 : rest.x,
              y: rest.y,
            }}
            onAnimationComplete={isFront && sliding ? finishSlide : void 0}
            aria-label={
              isFront ? `${photo.name ?? photo.alt} \u2014 next` : void 0
            }
            className="absolute inset-0 overflow-hidden rounded-2xl border-[6px] border-white bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06),0_14px_32px_rgba(0,0,0,0.14)] focus-visible:outline-2 focus-visible:outline-blue-600 focus-visible:outline-offset-2"
            drag={isFront && !reduceMotion ? "x" : false}
            dragSnapToOrigin
            key={photo.id}
            onClick={() => {
              if (!isFront) {
                return;
              }
              if (justDragged.current) {
                justDragged.current = false;
                return;
              }
              cycle();
            }}
            onDragEnd={() => {
              justDragged.current = true;
              cycle();
            }}
            onKeyDown={(e) => {
              if (isFront && (e.key === "Enter" || e.key === " ")) {
                e.preventDefault();
                cycle();
              }
            }}
            role={isFront ? "button" : void 0}
            style={{
              cursor: isFront ? "grab" : "default",
              zIndex: photos.length - pos,
            }}
            tabIndex={isFront ? 0 : -1}
            transition={
              reduceMotion
                ? { duration: 0 }
                : { damping: 30, stiffness: 320, type: "spring" }
            }
            whileDrag={{ cursor: "grabbing" }}
          >
            <img
              alt={photo.alt}
              className="h-full w-full object-cover object-top"
              draggable={false}
              src={photo.src}
            />
            {photo.name || photo.role ? (
              <figcaption
                className={cn(
                  "absolute inset-x-0 bottom-0 flex flex-col gap-px bg-gradient-to-t from-black/60 to-transparent p-3.5 text-white transition-opacity",
                  !isFront && "opacity-0",
                )}
              >
                {photo.name ? (
                  <span className="font-semibold text-sm">{photo.name}</span>
                ) : null}
                {photo.role ? (
                  <span className="text-xs opacity-85">{photo.role}</span>
                ) : null}
              </figcaption>
            ) : null}
            {pos > 0 && (
              <span
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-white"
                style={{ opacity: pos === 1 ? 0.2 : 0.36 }}
              />
            )}
          </motion.div>
        );
      })}
    </div>
  );
}
const pictures = ["Glacier", "Orbit", "Tide", "Dune", "Eclipse"].map(
  (name, i) => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 130"><rect width="160" height="130" fill="${["#d1e9ff", "#a4c9ff", "#a6dff4", "#f6debc", "#acbaf0"][i]}"/><circle cx="${38 + i * 17}" cy="42" r="27" fill="#fff9e8"/><path d="M-15 115 Q55 ${i * 18 - 35} 98 77 T180 25 V140 H0" fill="#578cc9"/><path d="M-15 135 Q65 39 126 87 T180 47 V140 H0" fill="#173963"/></svg>`;
    const image = "data:image/svg+xml," + encodeURIComponent(svg);
    return { id: name, name, alt: name, image, src: image };
  },
);
export default function Demo() {
  return <PhotoStack photos={pictures.slice(0, 4)} />;
}
