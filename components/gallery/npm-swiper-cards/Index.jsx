import React from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { EffectCards } from "swiper/modules";
import "swiper/css";
import "swiper/css/effect-cards";
import photo9 from "./assets/1500534314209-a25ddb2bd429.jpg";
import photo0 from "./assets/1441974231531-c6227db76b6e.jpg";
import photo11 from "./assets/1519681393784-d120267933ba.jpg";
import photo8 from "./assets/1500530855697-b586d89ba3ee.jpg";
const images = [photo9, photo0, photo11, photo8];
import "./demo.css";
export default function Demo() {
  return (
    <main>
      <Swiper
        effect="cards"
        modules={[EffectCards]}
        grabCursor
        onTap={(s) => (s.isEnd ? s.slideTo(0) : s.slideNext())}
      >
        {images.map((src, i) => (
          <SwiperSlide key={src}>
            <img src={src} alt={"Field trip " + (i + 1)} />
            <small className="tag">Field notes　/　0{i + 1}</small>
          </SwiperSlide>
        ))}
      </Swiper>
    </main>
  );
}
