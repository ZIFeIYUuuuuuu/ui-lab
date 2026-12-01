import React, { useState, useRef, useEffect } from "react";
import "./styles.css";
export default function Component({ avoid = false }) {
  const [slow, setSlow] = useState(false),
    [values, setValues] = useState([]),
    track = useRef(null),
    dot = useRef(null),
    anim = useRef(),
    next = useRef(true),
    raf = useRef(0);
  useEffect(
    () => () => {
      anim.current?.cancel();
      cancelAnimationFrame(raf.current);
    },
    [],
  );
  function run() {
    cancelAnimationFrame(raf.current);
    const width = track.current.clientWidth - 28,
      x =
        dot.current.getBoundingClientRect().left -
        track.current.getBoundingClientRect().left,
      end = next.current ? width : 0,
      from = avoid ? (next.current ? 0 : width) : x;
    next.current = !next.current;
    const t = performance.now(),
      duration = matchMedia("(prefers-reduced-motion: reduce)").matches
        ? 1
        : slow
          ? 1250
          : 230;
    anim.current?.cancel();
    dot.current.style.transform = "translateX(" + end + "px)";
    anim.current = dot.current.animate(
      [
        { transform: "translateX(" + from + "px)" },
        { transform: "translateX(" + end + "px)" },
      ],
      { duration, easing: "ease-out" },
    );
    const samples = ["输入 " + Math.round(x) + "px"];
    function sample(now) {
      const position =
        dot.current.getBoundingClientRect().left -
        track.current.getBoundingClientRect().left;
      samples.push(Math.round(now - t) + "ms / " + Math.round(position) + "px");
      setValues([...samples]);
      if (now - t < duration) raf.current = requestAnimationFrame(sample);
    }
    raf.current = requestAnimationFrame(sample);
  }
  return (
    <section className="fn-lab" aria-label="慢放并采样实际过渡">
      <label>
        <input
          type="checkbox"
          checked={slow}
          onChange={(e) => setSlow(e.target.checked)}
        />
        慢放
      </label>
      <button onClick={run}>反向切换</button>
      <div ref={track} style={{ height: 34, background: "#dce6d9" }}>
        <div
          ref={dot}
          style={{ width: 28, height: 34, background: "#315b49" }}
        />
      </div>
      <output>
        {values[0]} · {values[1]} · {values.at(-1)}
      </output>
    </section>
  );
}
