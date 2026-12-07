import { useRef } from "react";
import { useMotionValue } from "motion/react";

export default function usePointerTarget({ axis }) {
  const surface = useRef(null);
  const captured = useRef(null);
  const x = useMotionValue(23);
  const y = useMotionValue(25);

  function update(left, top) {
    const box = surface.current.getBoundingClientRect();
    x.set(Math.max(16, Math.min(box.width - 16, left)));
    if (axis !== "horizontal") y.set(Math.max(16, Math.min(box.height - 16, top)));
  }

  function read(event) {
    const box = surface.current.getBoundingClientRect();
    update(event.clientX - box.left, event.clientY - box.top);
  }

  const handlers = {
    onPointerDown(event) {
      if (!event.isPrimary || event.button !== 0) return;
      captured.current = event.pointerId;
      event.currentTarget.focus({ preventScroll: true });
      event.currentTarget.setPointerCapture(event.pointerId);
      read(event);
    },
    onPointerMove(event) {
      if ((event.pointerType === "mouse" && captured.current === null) || captured.current === event.pointerId) read(event);
    },
    onLostPointerCapture(event) {
      if (captured.current === event.pointerId) captured.current = null;
    },
    onKeyDown(event) {
      const steps = { ArrowLeft: [-20, 0], ArrowRight: [20, 0], ArrowUp: [0, -20], ArrowDown: [0, 20] };
      if (event.key === "Home") {
        event.preventDefault();
        update(23, 25);
      } else if (steps[event.key] && (axis !== "horizontal" || steps[event.key][0] !== 0)) {
        event.preventDefault();
        const [dx, dy] = steps[event.key];
        update(x.get() + dx, y.get() + dy);
      }
    },
  };
  return { surface, handlers, x, y };
}
