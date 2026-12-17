import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import useEmblaCarousel from "embla-carousel-react";

const titles = [
  "Block Reader",
  "Forest Fungi",
  "Golden Dusk",
  "Silent Peaks",
  "Emerald Woods",
  "Falling Mist",
  "Midnight Veil",
  "Azure Ridge",
  "Cloud Summit",
];
const photos = [13, 9, 20, 21, 25, 32, 19, 3, 2].map(
  (id) => new URL(`./assets/${id}.jpeg`, import.meta.url).href,
);
function Gallery() {
  const [viewport, api] = useEmblaCarousel({
    loop: true,
    align: "center",
    breakpoints: { "(prefers-reduced-motion: reduce)": { duration: 0 } },
  });
  const [active, setActive] = useState(0);
  useEffect(() => {
    if (!api) return;
    const update = () => setActive(api.selectedScrollSnap());
    api.on("select", update);
    return () => {
      api.off("select", update);
    };
  }, [api]);
  return (
    <section
      aria-label="Skiper UI gallery"
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") api?.scrollPrev();
        if (e.key === "ArrowRight") api?.scrollNext();
      }}
    >
      <div ref={viewport} className="viewport">
        <div className="rail">
          {photos.map((src, i) => (
            <article key={src} aria-current={i === active}>
              <div className="mask">
                <div className="frame">
                  <img src={src} alt={titles[i] + " by AarzooAly"} />
                </div>
              </div>
              <span>{titles[i]}</span>
            </article>
          ))}
        </div>
      </div>
      <nav>
        {titles.map((title, i) => (
          <button
            key={title}
            aria-label={"Go to slide " + (i + 1)}
            aria-current={i === active}
            onClick={() => api?.scrollTo(i)}
          />
        ))}
      </nav>
      {["Previous", "Next"].map((label, i) => (
        <button
          className="arrow"
          key={label}
          aria-label={label + " slide"}
          onClick={() => (i ? api?.scrollNext() : api?.scrollPrev())}
        >
          <svg
            width="24"
            height="24"
            stroke="white"
            fill="none"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d={i ? "m9 18 6-6-6-6" : "m15 18-6-6 6-6"} />
          </svg>
        </button>
      ))}
    </section>
  );
}
createRoot(document.querySelector("main")).render(<Gallery />);
