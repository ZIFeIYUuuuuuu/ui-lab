import React, { useRef, useState } from "react";
import { Splide, SplideSlide } from "@splidejs/react-splide";
import "@splidejs/react-splide/css";
import "./styles.css";

export default function PlateMotion({ avoid = false }) {
  const ref = useRef(null),
    [mode, setMode] = useState("进入"),
    [at, setAt] = useState(0);
  return (
    <section className="fn-lab">
      <label>
        动作语境
        <select
          value={mode}
          onChange={(e) => {
            setMode(e.target.value);
            setAt(0);
          }}
        >
          <option>进入</option>
          <option>在场移动</option>
        </select>
      </label>
      <Splide
        key={mode}
        ref={ref}
        aria-label="校样印张"
        options={{
          type: mode === "进入" ? "fade" : "slide",
          rewind: true,
          arrows: false,
          pagination: false,
          speed: 420,
          easing: avoid
            ? "linear"
            : mode === "进入"
              ? "ease-out"
              : "ease-in-out",
        }}
        onMoved={(_, index) => setAt(index)}
      >
        {["印张封面", "内页校样"].map((s, i) => (
          <SplideSlide key={s}>
            <article
              style={{ padding: 28, background: i ? "#efe6cd" : "#dbe5d6" }}
            >
              {s}
            </article>
          </SplideSlide>
        ))}
      </Splide>
      <button onClick={() => ref.current?.go(at ? "<" : ">")}>往返</button>
      <output>当前印张 · {at ? "内页校样" : "印张封面"}</output>
    </section>
  );
}
