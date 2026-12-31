import React, { useRef, useState } from "react";
import Moveable from "react-moveable";
import { RotateCcw } from "lucide-react";
import surf from "./assets/surf.jpg";
import "./style.css";

export default function PhotoTransform({
  src = surf,
  alt = "Surfer riding a turquoise wave",
  onChange,
}) {
  const [photo, setPhoto] = useState(null);
  const [rotation, setRotation] = useState(-8);
  const controls = useRef(null);

  function apply(transform) {
    photo.style.transform = transform;
    const matrix = new DOMMatrix(getComputedStyle(photo).transform);
    setRotation(Math.round((Math.atan2(matrix.b, matrix.a) * 180) / Math.PI));
    onChange?.(transform);
  }
  function reset() {
    apply("rotate(-8deg)");
    controls.current.updateRect();
  }
  function nudge(event) {
    const actions = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
    if (event.key === "Home") {
      event.preventDefault();
      reset();
      return;
    }
    if (!Object.hasOwn(actions, event.key)) return;
    event.preventDefault();
    const [dx, dy] = actions[event.key];
    if (event.altKey) {
      controls.current.request("rotatable", { deltaRotate: dx + dy }, true);
    } else {
      const step = event.shiftKey ? 10 : 1;
      controls.current.request("draggable", { deltaX: dx * step, deltaY: dy * step }, true);
    }
  }
  return (
    <section className="transform-board" aria-label="Image transform">
      <img
        ref={setPhoto}
        src={src}
        alt={alt}
        draggable={false}
        tabIndex={0}
        onKeyDown={nudge}
        title="Arrow keys to move · Alt + arrow to rotate · Home to reset"
      />
      {photo && (
        <Moveable
          ref={controls}
          target={photo}
          draggable
          rotatable
          scalable
          keepRatio
          origin={false}
          renderDirections={["nw", "ne", "sw", "se"]}
          rotationPosition="top"
          snappable
          snapRotationDegrees={[-180, -90, -45, 0, 45, 90, 180]}
          snapRotationThreshold={4}
          bounds={{ left: 12, top: 36, right: 12, bottom: 12, position: "css" }}
          onDrag={(event) => apply(event.transform)}
          onRotate={(event) => apply(event.drag.transform)}
          onScaleStart={(event) => event.setMinScaleSize([76, 51])}
          onScale={(event) => apply(event.drag.transform)}
          useResizeObserver
        />
      )}
      <output>{rotation}°</output>
      <button aria-label="Reset image" onClick={reset}>
        <RotateCcw size={16} />
      </button>
    </section>
  );
}
