import React from "react";
import photo from "./assets/vision.avif";
import "./style.css";
function follow({ currentTarget: node, clientX, clientY }) {
  const r = node.getBoundingClientRect();
  node.style.setProperty(
    "--x",
    Math.floor(((clientX - r.left) * node.offsetWidth) / r.width) + "px",
  );
  node.style.setProperty(
    "--y",
    Math.floor(((clientY - r.top) * node.offsetHeight) / r.height) + "px",
  );
}
export default function Lens() {
  return (
    <article className="ac-lens">
      <div className="optics" onPointerEnter={follow} onPointerMove={follow}>
        <img src={photo} alt="Apple Vision Pro" />
        <div aria-hidden="true">
          <img src={photo} alt="" />
        </div>
      </div>
      <section>
        <h2>Apple Vision Pro</h2>
        <p>
          The all new apple vision pro was the best thing that happened around 8
          months ago, not anymore.
        </p>
      </section>
    </article>
  );
}
