import React, { useState, useEffect } from "react";
import useEmblaCarousel from "embla-carousel-react";
import "./styles.css";
const editions = ["Orbit", "Fold", "Phase"];
export default function RubberBandCarousel() {
  const [ref, api] = useEmblaCarousel({
      loop: false,
      breakpoints: { "(prefers-reduced-motion: reduce)": { duration: 0 } },
    }),
    [index, setIndex] = useState(0);
  useEffect(() => {
    if (!api) return;
    const sync = () => setIndex(api.selectedScrollSnap());
    api.on("select", sync);
    return () => {
      api.off("select", sync);
    };
  }, [api]);
  return (
    <section
      className="edition-deck"
      tabIndex={0}
      aria-label="构成海报"
      onKeyDown={(e) => {
        if (["ArrowRight", "ArrowLeft"].includes(e.key)) {
          e.preventDefault();
          e.key === "ArrowRight" ? api?.scrollNext() : api?.scrollPrev();
        }
      }}
    >
      <div className="edition-window" ref={ref}>
        <div className="edition-track">
          {editions.map((name, i) => (
            <article key={name}>
              <small>FORM STUDIES　/　0{i + 1}</small>
              <strong>{name}</strong>
              <i aria-hidden="true" />
            </article>
          ))}
        </div>
      </div>
      <div className="edition-nav">
        <button
          aria-label="上一幅"
          disabled={!index}
          onClick={() => api?.scrollPrev()}
        >
          ←
        </button>
        {editions.map((name, i) => (
          <button
            className="edition-dot"
            key={name}
            aria-label={name}
            aria-current={i === index}
            onClick={() => api?.scrollTo(i)}
          />
        ))}
        <button
          aria-label="下一幅"
          disabled={index === 2}
          onClick={() => api?.scrollNext()}
        >
          →
        </button>
      </div>
    </section>
  );
}
