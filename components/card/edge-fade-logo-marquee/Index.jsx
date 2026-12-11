import React, { useState, useRef, useEffect } from "react";
const pill =
  "rounded-full border border-[#dadce0] bg-white px-3 py-1.5 text-sm aria-pressed:bg-[#e8f0fe]";

export default function EdgeFadeLogoMarquee() {
  const [fast, setFast] = useState(false),
    track = useRef(null),
    anim = useRef(null);
  useEffect(() => {
    anim.current = track.current.animate(
      [{ transform: "translateX(0)" }, { transform: "translateX(-50%)" }],
      { duration: 16000, iterations: Infinity },
    );
    return () => anim.current.cancel();
  }, []);
  const marks = [
    "M2 19 12 3 22 19Z",
    "M3 12 12 3 21 12 12 21Z",
    "M4 5H20V19H4Z",
    "M3 20 9 4H14L8 20ZM13 20 19 4H22L16 20Z",
    "M3 19V5L12 13 21 5V19Z",
    "M12 2 22 9 18 21H6L2 9Z",
  ];
  return (
    <main className="w-full min-w-0 max-w-xl text-center">
      <div
        onMouseEnter={() => anim.current.pause()}
        onMouseLeave={() => anim.current.play()}
        className="overflow-hidden"
        style={{
          maskImage:
            "linear-gradient(90deg,transparent,black 12%,black 88%,transparent)",
        }}
      >
        <div ref={track} className="flex w-max">
          {[0, 1].map((copy) => (
            <div
              key={copy}
              aria-hidden={copy === 1}
              className="flex gap-3 pr-3"
            >
              {["Arc", "Facet", "Mono", "Shift", "Fold", "Orbit"].map(
                (name, i) => (
                  <span
                    key={name}
                    className="flex items-center gap-2 rounded-full border border-[#dadce0] bg-white px-5 py-3"
                  >
                    <svg width="22" height="22" viewBox="0 0 24 24">
                      <path d={marks[i]} fill="#041e49" />
                    </svg>
                    {name}
                  </span>
                ),
              )}
            </div>
          ))}
        </div>
      </div>
      <button
        className={pill + " mt-6"}
        aria-pressed={fast}
        onClick={() => {
          anim.current.updatePlaybackRate(fast ? 1 : 2);
          setFast(!fast);
        }}
      >
        {fast ? "快速" : "慢速"} ⇄
      </button>
    </main>
  );
}
