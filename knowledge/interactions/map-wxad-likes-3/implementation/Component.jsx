import React, { useState } from "react";
import ConfettiExplosion from "react-confetti-explosion";
export default function BallotCelebration({ avoid = false }) {
  const [vote, choose] = useState(false),
    [burst, flash] = useState(0);
  return (
    <section className="fn-lab">
      <h3>夏刊封面提案</h3>
      <p>编辑部投票 · {vote ? 13 : 12} 票</p>
      <button
        aria-pressed={vote}
        onClick={() => {
          if (!vote) flash((n) => n + 1);
          choose(!vote);
        }}
      >
        {vote ? "撤回赞同" : "赞同"}
      </button>
      <div
        style={{
          height: 65,
          display: "grid",
          placeItems: "center",
          overflow: "hidden",
        }}
      >
        {burst > 0 && (avoid || vote) && (
          <ConfettiExplosion
            key={burst}
            particleCount={35}
            force={0.3}
            width={160}
            height={75}
            duration={900}
          />
        )}
      </div>
    </section>
  );
}
