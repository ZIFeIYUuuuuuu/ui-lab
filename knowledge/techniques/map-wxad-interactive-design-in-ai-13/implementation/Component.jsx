import React, { useRef, useState, useEffect } from "react";
import Slide from "@mui/material/Slide";
export default function ReversalInspect({ avoid = false }) {
  const [visible, toggle] = useState(true),
    [slow, setSlow] = useState(false),
    [key, reset] = useState(0),
    [result, write] = useState("尚未采样");
  const host = useRef(null),
    target = useRef(null),
    frame = useRef(0);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  function change() {
    toggle((v) => !v);
    if (avoid) reset((k) => k + 1);
    cancelAnimationFrame(frame.current);
    const start = performance.now(),
      samples = [];
    function read() {
      if (target.current)
        samples.push(target.current.getBoundingClientRect().left);
      if (performance.now() - start < (slow ? 970 : 320))
        frame.current = requestAnimationFrame(read);
      else if (samples.length > 1)
        write(
          "采样 " +
            samples.length +
            " 帧 · 行程 " +
            Math.round(Math.max(...samples) - Math.min(...samples)) +
            " px",
        );
    }
    read();
  }
  return (
    <section className="fn-lab">
      <label>
        <input
          type="checkbox"
          checked={slow}
          onChange={(e) => setSlow(e.target.checked)}
        />
        慢放
      </label>
      <div
        ref={host}
        style={{ overflow: "hidden", position: "relative", height: 100 }}
      >
        <Slide
          key={key}
          container={() => host.current}
          direction="right"
          in={visible}
          timeout={slow ? 900 : 250}
        >
          <article ref={target} style={{ padding: 20, background: "#d7e9da" }}>
            待核对的制版样张
          </article>
        </Slide>
      </div>
      <button onClick={change}>反向切换</button>
      <output>{result}</output>
    </section>
  );
}
