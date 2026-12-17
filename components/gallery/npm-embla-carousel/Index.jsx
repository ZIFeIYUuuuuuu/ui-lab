import React, { useState, useEffect } from "react";
import useEmblaCarousel from "embla-carousel-react";
import photo10 from "./assets/1501785888041-af3ef285b470.jpg";
import photo3 from "./assets/1470071459604-3b5ec3a7fe05.jpg";
import photo9 from "./assets/1500534314209-a25ddb2bd429.jpg";
import photo6 from "./assets/1476610182048-b716b8518aae.jpg";
const images = [photo10, photo3, photo9, photo6];
import "./demo.css";
export default function Demo() {
  const [ref, api] = useEmblaCarousel({ loop: true }),
    [n, set] = useState(0);
  useEffect(() => {
    if (!api) return;
    const sync = () => set(api.selectedScrollSnap());
    api.on("select", sync);
    return () => {
      api.off("select", sync);
    };
  }, [api]);
  return (
    <main>
      <div ref={ref} className="frame">
        <section>
          {images.map((src, i) => (
            <img key={src} src={src} alt={"Landscape " + (i + 1)} />
          ))}
        </section>
      </div>
      <nav>
        <button onClick={() => api.scrollPrev()}>←</button>
        <output>0{n + 1} / 04</output>
        <button onClick={() => api.scrollNext()}>→</button>
      </nav>
    </main>
  );
}
