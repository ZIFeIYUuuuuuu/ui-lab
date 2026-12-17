import Swiper from "swiper";
import { EffectCoverflow, Pagination, Keyboard } from "swiper/modules";
import "swiper/css";
import "swiper/css/effect-coverflow";
import "swiper/css/pagination";

const deck = document.querySelector(".swiper-wrapper");
for (const id of [11, 13, 32, 20, 21, 19]) {
  const slide = document.createElement("div");
  slide.className = "swiper-slide";
  const img = new Image();
  img.src = new URL(`./assets/${id}.jpeg`, import.meta.url).href;
  img.alt = "Illustration by AarzooAly";
  slide.append(img);
  deck.append(slide);
}
new Swiper(".swiper", {
  modules: [EffectCoverflow, Pagination, Keyboard],
  effect: "coverflow",
  loop: true,
  centeredSlides: true,
  grabCursor: true,
  speed: matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 300,
  keyboard: { enabled: true },
  pagination: { el: ".swiper-pagination", clickable: true },
  slidesPerView: 2.43,
  spaceBetween: 40,
  coverflowEffect: {
    rotate: 0,
    depth: 100,
    modifier: 2.5,
    slideShadows: false,
  },
});
