import React, { useRef, useState } from "react";
import Effect from "./shader-reveal-planetary-transition/index.tsx";

const photos = [
  new URL('./assets/1518837695005-2083093ee35b.jpg', import.meta.url).href,
  new URL('./assets/1464822759023-fed622ff2c3b.jpg', import.meta.url).href,
  new URL('./assets/1470770841072-f978cf4d019e.jpg', import.meta.url).href
];

export default function Demo() {
  const [index, setIndex] = useState(0);
  return (
    <section className="album">
      <Effect className="frame" transitionKey={index}>
        <img className="photo" src={photos[index]} alt="自然风光" />
      </Effect>
      <button type="button" aria-label="下一张照片" onClick={() => setIndex((index + 1) % photos.length)}>
        <span className="counter">0{index + 1} / 03　→</span>
      </button>
    </section>
  );
}
