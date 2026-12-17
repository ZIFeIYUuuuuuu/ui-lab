import React, { useRef } from "react";
import "./styles.css";
const photos = [new URL("./assets/0.jpg", import.meta.url).href];
export default function Demo() {
  const layer = useRef();
  function slide(e, enter) {
    const el = layer.current,
      r = e.currentTarget.getBoundingClientRect(),
      x = (e.clientX - r.left) / r.width - 0.5,
      y = (e.clientY - r.top) / r.height - 0.5;
    const edge =
      Math.abs(x) > Math.abs(y)
        ? "translateX(" + Math.sign(x) * 100 + "%)"
        : "translateY(" + Math.sign(y) * 100 + "%)";
    const prev = getComputedStyle(el).transform;
    const moving = el.getAnimations().length;
    el.getAnimations().forEach((a) => a.cancel());
    el.style.transform = enter ? "none" : edge;
    if (!matchMedia("(prefers-reduced-motion:reduce)").matches)
      el.animate(
        [
          { transform: moving || !enter ? prev : edge },
          { transform: el.style.transform },
        ],
        { duration: 340, easing: "cubic-bezier(.22,.7,.23,1)" },
      );
  }
  return (
    <section className="rep-acet-direction-hover">
      <button
        onPointerEnter={(e) => slide(e, true)}
        onPointerLeave={(e) => slide(e, false)}
        onFocus={(e) => {
          if (e.target.matches(":focus-visible")) slide(e, true);
        }}
        onBlur={(e) => slide(e, false)}
        onClick={(e) => {
          if (!e.detail) slide(e, true);
        }}
      >
        <img src={photos[0]} alt="Lake and cabin" />
        <span ref={layer}>
          <small>FIELD NOTES / 01</small>
          <strong>Lago di Braies</strong>South Tyrol, Italy
        </span>
      </button>
    </section>
  );
}
