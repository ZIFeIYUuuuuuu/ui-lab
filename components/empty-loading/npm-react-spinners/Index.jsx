import React, { useState } from "react";
import {
  GridLoader,
  PacmanLoader,
  BeatLoader,
  MoonLoader,
} from "react-spinners";
const loaders = {
  Grid: GridLoader,
  Pacman: PacmanLoader,
  Beat: BeatLoader,
  Moon: MoonLoader,
};
import "./demo.css";
export default function Demo() {
  const [type, set] = useState("Grid"),
    [speed, adjust] = useState(1),
    Loader = loaders[type];
  return (
    <main>
      <section>
        <Loader
          key={speed}
          color="#b1a1ff"
          size={type === "Moon" ? 54 : type === "Pacman" ? 24 : 16}
          speedMultiplier={speed}
        />
      </section>
      <nav>
        {Object.keys(loaders).map((k) => (
          <button key={k} aria-pressed={k === type} onClick={() => set(k)}>
            {k}
          </button>
        ))}
      </nav>
      <nav>
        <input
          aria-label="Speed"
          type="range"
          min=".5"
          max="2"
          step=".1"
          value={speed}
          onChange={(e) => adjust(+e.target.value)}
        />
        <output>{speed.toFixed(1)}×</output>
      </nav>
    </main>
  );
}
