import React from "react";
import "./styles.css";
const photos = [
  new URL("./assets/0.jpg", import.meta.url).href,
  new URL("./assets/1.jpg", import.meta.url).href,
  new URL("./assets/2.jpg", import.meta.url).href,
  new URL("./assets/3.jpg", import.meta.url).href,
];
export default function Demo() {
  const quotes = [
      "I can sketch a flow over coffee and put it in front of customers by lunch.",
      "Our review calls got shorter. Everyone sees the same changes as they happen.",
      "The first time our design system felt as fast as our ideas.",
      "Even the smallest motion detail survives the handoff to engineering.",
    ],
    names = ["Nora Wells", "Evan Lee", "Ada Silva", "Ben Ford"],
    roles = [
      "Founder, Arc",
      "Design lead, Flow",
      "Product designer, Isle",
      "Engineer, Base",
    ];
  function speed(e, to) {
    const a = e.currentTarget.getAnimations()[0];
    if (!a) return;
    cancelAnimationFrame(a.ramp);
    const start = performance.now(),
      rate = a.playbackRate;
    function frame(t) {
      const p = Math.min(1, (t - start) / 420);
      a.updatePlaybackRate(rate + (to - rate) * p);
      if (p < 1) a.ramp = requestAnimationFrame(frame);
    }
    a.ramp = requestAnimationFrame(frame);
  }
  return (
    <section className="rep-acet-infinite-cards">
      {[0, 1].map((k) => (
        <div
          className="track"
          key={k}
          onPointerEnter={(e) => speed(e, 0)}
          onPointerLeave={(e) => speed(e, 1)}
        >
          {Array.from({ length: 8 }, (_, j) => {
            const n = (j + k * 2) % 4;
            return (
              <article key={j} className="panel">
                <p>“{quotes[n]}”</p>
                <div className="row">
                  <img src={photos[n]} alt="" />
                  <div>
                    {names[n]}
                    <br />
                    <small>{roles[n]}</small>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ))}
    </section>
  );
}
