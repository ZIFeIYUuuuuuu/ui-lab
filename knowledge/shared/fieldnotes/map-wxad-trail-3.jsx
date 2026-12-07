import React, { useRef, useEffect } from "react";
export default function Specimen({ avoid = false }) {
  const surface = useRef(null),
    tail = useRef(null),
    dot = useRef(null),
    target = useRef(10),
    x = useRef(10),
    v = useRef(0),
    handle = useRef(0);
  function draw() {
    const gap = target.current - x.current;
    v.current = (v.current + gap * 0.15) * 0.72;
    x.current += v.current;
    dot.current.style.left = target.current + "px";
    tail.current.style.left = Math.min(x.current, target.current) + 8 + "px";
    tail.current.style.width = Math.abs(x.current - target.current) + 8 + "px";
    handle.current =
      Math.abs(gap) + Math.abs(v.current) > 0.2
        ? requestAnimationFrame(draw)
        : 0;
  }
  function move(to) {
    target.current = Math.max(
      0,
      Math.min(surface.current.clientWidth - 24, to),
    );
    if (avoid || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      x.current = target.current;
      v.current = 0;
    }
    if (!handle.current) draw();
  }
  useEffect(() => {
    move(10);
    return () => cancelAnimationFrame(handle.current);
  }, []);
  return (
    <>
      <div
        ref={surface}
        tabIndex={0}
        aria-label="移动指针或使用左右方向键"
        style={{
          height: 90,
          position: "relative",
          background: "#dde6d8",
          overflow: "hidden",
        }}
        onPointerMove={(e) =>
          move(e.clientX - e.currentTarget.getBoundingClientRect().left)
        }
        onPointerLeave={() => move(10)}
        onKeyDown={(e) => {
          if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
            e.preventDefault();
            move(target.current + (e.key === "ArrowRight" ? 25 : -25));
          }
        }}
      >
        <i
          ref={tail}
          style={{
            position: "absolute",
            top: 42,
            height: 8,
            borderRadius: 6,
            background: "#6f987c",
          }}
        />
        <b
          ref={dot}
          style={{
            position: "absolute",
            top: 34,
            width: 24,
            height: 24,
            borderRadius: "50%",
            background: "#265941",
          }}
        />
      </div>
    </>
  );
}
