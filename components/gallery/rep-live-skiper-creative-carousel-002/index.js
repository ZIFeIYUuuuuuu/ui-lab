import Swiper from "swiper";
import { Autoplay, EffectCreative, Pagination, Keyboard } from "swiper/modules";
import "swiper/css";
document.querySelector("main").innerHTML =
  '<div class="swiper"><div class="swiper-wrapper"></div><div class="swiper-pagination"></div></div>';
import "swiper/css/effect-creative";
import "swiper/css/pagination";

const deck = document.querySelector(".swiper-wrapper");
for (const id of [13, 32, 20, 21, 19, 1, 2, 3, 4, 5, 6]) {
  const slide = document.createElement("div");
  slide.className = "swiper-slide";
  const image = new Image();
  image.src = new URL(`./assets/${id}.jpeg`, import.meta.url).href;
  image.alt = "Illustration by AarzooAly";
  slide.append(image);
  deck.append(slide);
}

new Swiper(".swiper", {
  modules: [Autoplay, EffectCreative, Pagination, Keyboard],
  loop: true,
  autoplay: matchMedia("(prefers-reduced-motion: reduce)").matches
    ? false
    : { delay: 1500 },
  grabCursor: true,
  keyboard: { enabled: true },
  speed: matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 300,
  effect: "creative",
  centeredSlides: true,
  slidesPerView: "auto",
  pagination: { el: ".swiper-pagination", clickable: true },
  creativeEffect: {
    prev: { translate: [0, 0, -400], shadow: true },
    next: { translate: ["100%", 0, 0] },
  },
});
