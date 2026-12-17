import React, { useState } from "react";
import ConfettiExplosion from "react-confetti-explosion";
import "./demo.css";
export default function Demo() {
  const [n, set] = useState(0);
  return (
    <main>
      <button onClick={() => set((v) => v + 1)}>✦　Celebrate</button>
      {n > 0 && (
        <aside>
          <ConfettiExplosion
            key={n}
            duration={1900}
            width={Math.min(window.innerWidth, 780)}
            force={0.45}
            onComplete={() => set(0)}
          />
        </aside>
      )}
    </main>
  );
}
