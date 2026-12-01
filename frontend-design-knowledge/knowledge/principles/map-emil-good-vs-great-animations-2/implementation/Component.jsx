import React, { useState, useRef } from "react";
import "./styles.css";
export default function Component({ avoid = false }) {
  const [at, setAt] = useState(null),
    wrap = useRef(null),
    panel = useRef(null),
    anchors = useRef([]),
    animation = useRef();
  const names = ["左侧入口", "右侧入口"];
  React.useLayoutEffect(() => {
    if (at === null) return;
    const node = panel.current;
    function align() {
      const a = anchors.current[at].getBoundingClientRect(),
        left =
          anchors.current[at].offsetLeft +
          (anchors.current[at].offsetWidth - node.offsetWidth) / 2;
      node.style.left =
        Math.max(
          0,
          Math.min(wrap.current.clientWidth - node.offsetWidth, left),
        ) + "px";
      const x =
        a.left +
        a.width / 2 -
        (wrap.current.getBoundingClientRect().left + node.offsetLeft);
      node.style.transformOrigin = avoid
        ? "center"
        : x + "px " + (at === 0 ? "0%" : "100%");
    }
    align();
    const ob = new ResizeObserver(align);
    ob.observe(wrap.current);
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
      animation.current = node.animate(
        [
          { transform: "scale(.55)", opacity: 0.35 },
          { transform: "scale(1)", opacity: 1 },
        ],
        { duration: 220, easing: "ease-out" },
      );
    return () => {
      ob.disconnect();
      animation.current?.cancel();
    };
  }, [at, avoid]);
  return (
    <section className="fn-lab" aria-label="在不同触发点打开面板并观察生长原点">
      <div
        ref={wrap}
        style={{ position: "relative", height: 160 }}
        onKeyDown={(e) => {
          if (e.key === "Escape" && at !== null) {
            anchors.current[at].focus();
            setAt(null);
          }
        }}
      >
        {names.map((s, i) => (
          <button
            key={s}
            ref={(el) => (anchors.current[i] = el)}
            aria-expanded={at === i}
            style={{
              position: "absolute",
              ...(i ? { right: 0, bottom: 0 } : { left: 0, top: 0 }),
            }}
            onClick={() => setAt(at === i ? null : i)}
          >
            {s}
          </button>
        ))}
        {at !== null && (
          <div
            className="fn-paper"
            ref={panel}
            style={{
              position: "absolute",
              top: at === 0 ? 34 : undefined,
              bottom: at === 1 ? 34 : undefined,
              width: "min(180px,100%)",
            }}
          >
            选择纸样 · {names[at]}
          </div>
        )}
      </div>
    </section>
  );
}
