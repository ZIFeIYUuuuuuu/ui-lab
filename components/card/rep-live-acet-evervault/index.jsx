import React from "react";
import "./style.css";
const alphabet =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
function reveal({ currentTarget: node, clientX, clientY }) {
  const r = node.getBoundingClientRect();
  node.style.setProperty(
    "--spot",
    Math.floor(((clientX - r.left) * 346) / r.width) +
      "px " +
      Math.floor(((clientY - r.top) * 346) / r.height) +
      "px",
  );
  const layer = node.querySelector("code");
  if (
    !layer.textContent ||
    !matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    layer.textContent = Array.from(
      { length: 1500 },
      () => alphabet[Math.floor(Math.random() * 62)],
    ).join("");
}
export default function Evervault() {
  return (
    <article className="ac-evervault">
      {["left", "right"].flatMap((x) =>
        ["top", "bottom"].map((y) => (
          <svg
            aria-hidden="true"
            key={x + y}
            width="24"
            height="24"
            style={{ position: "absolute", [x]: -12, [y]: -12 }}
          >
            <path
              d="M12 6v12m6-6H6"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        )),
      )}
      <div className="cipher" onPointerMove={reveal} onPointerEnter={reveal}>
        <i />
        <code aria-hidden="true" />
        <strong>hover</strong>
      </div>
      <h2>
        Hover over this card to reveal an awesome effect. Running out of copy
        here.
      </h2>
      <p>Watch me hover</p>
    </article>
  );
}
