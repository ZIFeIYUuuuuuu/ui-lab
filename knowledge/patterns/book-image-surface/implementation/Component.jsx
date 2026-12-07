import "swiper/css/bundle";
import React, { useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { A11y, Keyboard, Pagination } from "swiper/modules";
import "./styles.css";

export default function CaptionSwiper({ avoid = false }) {
  const [index, set] = useState(0),
    [captions, edit] = useState(["原始肖像", "人物细部"]);
  return (
    <section className="fn-lab">
      <Swiper
        modules={[A11y, Keyboard, Pagination]}
        keyboard
        pagination={{ clickable: true }}
        onSlideChange={(s) => set(s.activeIndex)}
      >
        {captions.map((s, i) => (
          <SwiperSlide key={i}>
            <figure
              style={{
                position: "relative",
                margin: 0,
                height: avoid && i ? 150 : 210,
              }}
            >
              <img
                alt={s}
                src="/grace-hopper.jpg"
                style={{
                  objectFit: "cover",
                  width: "100%",
                  height: "100%",
                  objectPosition: i ? "center 15%" : "center",
                }}
              />
              <figcaption
                style={{
                  position: "absolute",
                  bottom: 14,
                  background: avoid ? "transparent" : "#20362bcc",
                  color: "white",
                }}
              >
                {s}
              </figcaption>
            </figure>
          </SwiperSlide>
        ))}
      </Swiper>
      <label>
        当前字幕{" "}
        <input
          value={captions[index]}
          onChange={(e) =>
            edit((c) => c.map((s, i) => (i === index ? e.target.value : s)))
          }
        />
      </label>
    </section>
  );
}
