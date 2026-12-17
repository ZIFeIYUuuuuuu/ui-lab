import React, { useRef, useState } from "react";
import Effect from "./scroll-image-reveal/index.tsx";

const photos = [
  new URL('./assets/1518837695005-2083093ee35b.jpg', import.meta.url).href,
  new URL('./assets/1464822759023-fed622ff2c3b.jpg', import.meta.url).href,
  new URL('./assets/1470770841072-f978cf4d019e.jpg', import.meta.url).href
];

export default function Demo() {
  const container = useRef(null);
  return (
    <section ref={container} className="album roll" tabIndex={0} aria-label="滚动浏览风景">
      {photos.map((src, i) => (
        <Effect key={src} container={container} className="frame" src={src}
          alt={`自然风光 ${i + 1}`} mask="circle" offset={["start end", "start 0.05"]} />
      ))}
    </section>
  );
}
