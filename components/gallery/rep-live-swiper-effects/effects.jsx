import React from "react";
import solar from "./assets/solar.jpg";
import rose from "./assets/rose.jpg";
import signal from "./assets/signal.jpg";
import umber from "./assets/umber.jpg";
import copper from "./assets/copper.jpg";

export const photographs = [
  {
    title: "Solar",
    src: solar,
    alt: "A model in a yellow jacket and trousers against a clear sky",
    focus: 13,
  },
  { title: "Rose", src: rose, alt: "A studio portrait against a rose backdrop", focus: 40 },
  { title: "Signal", src: signal, alt: "A low-angle street portrait in red and black", focus: 17 },
  {
    title: "Umber",
    src: umber,
    alt: "A portrait of a man in a blue cap against a warm studio backdrop",
    focus: 23,
  },
  { title: "Copper", src: copper, alt: "A red-haired model by a brick wall", focus: 33 },
];
export const wrap = (index) => ((index % photographs.length) + photographs.length) % photographs.length;
const bounded = (value) => Math.max(0, Math.min(1, value));
const scaleAt = (width) => Math.min(1, width / 1198);

function Photo({ item, style = {}, copy = false }) {
  return (
    <img
      src={item.src}
      alt={copy ? "" : item.alt}
      draggable={false}
      style={{ objectPosition: "50% " + item.focus + "%", ...style }}
    />
  );
}

export function geometry(effect, width) {
  if (effect === "Material") {
    const gap = Math.max(6, 16 * scaleAt(width));
    const full = (width - gap * 3) / 2;
    return { gap, full, step: full + gap };
  }
  if (effect === "Expo") {
    const gap = Math.max(11, 32 * scaleAt(width));
    const full = (width - gap / 2) / 1.5;
    return { gap, full, step: full + gap };
  }
  return { gap: 0, full: width, step: width };
}

export function Material({ width, progress }) {
  const { gap, full, step } = geometry("Material", width);
  const base = Math.floor(progress);
  const fraction = progress - base;
  const incoming = 1 - fraction;
  const widths = [
    full * incoming,
    Math.min(full, full * (1 - 0.35 * incoming) + gap * (1 - 2 * incoming)),
    full * (0.35 + 0.3 * fraction) - gap,
    Math.max(0, full * 0.35 * fraction - gap),
  ];
  const positions = [gap, gap + step * incoming];
  positions[2] = positions[1] + widths[1] + gap * incoming;
  positions[3] = positions[2] + widths[2] + gap;
  return widths.map((size, order) => {
    const item = photographs[wrap(base + order)];
    const factor = bounded(size / full);
    const opacity = bounded(1 - Math.abs(order - fraction)) ** 4;
    const imageScale = 1 + 0.25 * (1 - factor);
    return (
      <article
        className="material-panel"
        key={item.title}
        data-photo={item.title}
        aria-hidden={Math.round(fraction) !== order}
        style={{ left: positions[order], width: Math.max(0, size), top: gap, bottom: gap }}
      >
        <Photo
          item={item}
          style={{ width: full, left: (size - full) / 2, transform: "scale(" + imageScale + ")" }}
        />
        <b style={{ opacity }}>{item.title}</b>
      </article>
    );
  });
}

const shutterOffsets = [-0.02, 0.08, -0.06, 0.16, -0.1];
export function Shutters({ width, progress }) {
  const base = Math.floor(progress);
  return [base, base + 1].map((index) => {
    const item = photographs[wrap(index)];
    const offset = (index - progress) * width;
    return (
      <article
        className="shutter-panel"
        key={item.title}
        data-photo={item.title}
        aria-hidden={Math.round(progress) !== index}
        style={{ transform: "translate3d(" + offset + "px,0,0)" }}
      >
        <Photo item={item} />
        {shutterOffsets.map((factor, order) => {
          const shift = (order * width) / shutterOffsets.length;
          return (
            <div
              key={order}
              className="shutter-cut"
              aria-hidden="true"
              style={{ left: shift + factor * offset, width: width / shutterOffsets.length + 0.5 }}
            >
              <Photo item={item} copy style={{ width, left: -shift - 0.1 * offset }} />
            </div>
          );
        })}
        <b>{item.title}</b>
      </article>
    );
  });
}

export function Expo({ width, progress }) {
  const { full, step } = geometry("Expo", width);
  const center = Math.round(progress);
  return [center - 1, center, center + 1].map((index) => {
    const item = photographs[wrap(index)];
    const relative = index - progress;
    const distance = bounded(Math.abs(relative));
    const direction = Math.sign(relative);
    const transform =
      "perspective(" +
      full * 1.07 +
      "px) rotateY(" +
      -direction * distance * 16 +
      "deg) scale(" +
      (1 + distance * 0.25) +
      ")";
    return (
      <article
        key={item.title}
        data-photo={item.title}
        className="expo-panel"
        aria-hidden={center !== index}
        style={{
          left: (width - full) / 2 + relative * step,
          width: full,
          transformOrigin: relative < 0 ? "100% 50%" : "0% 50%",
          transform,
        }}
      >
        <Photo
          item={item}
          style={{
            width: "125%",
            left: -12.5 - relative * 12.5 + "%",
            filter: "grayscale(" + distance + ")",
          }}
        />
        <b style={{ opacity: bounded(1 - 2 * distance) }}>{item.title}</b>
      </article>
    );
  });
}
