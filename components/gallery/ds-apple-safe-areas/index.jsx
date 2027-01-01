import React, { useState } from "react";
import { ChevronLeft, ChevronRight, Smartphone, PanelTop, Heart } from "lucide-react";
import forest from "./assets/forest.jpg";
import coast from "./assets/coast.jpg";
import lake from "./assets/lake.jpg";
import "./style.css";

const scenes = [
  [forest, "Pine trail"],
  [coast, "Blue lagoon"],
  [lake, "Alpine lake"],
];
export default function SafeAreaPhotos() {
  const [scene, set] = useState(0);
  const [wide, rotate] = useState(true);
  const [guides, mark] = useState(true);
  const [liked, toggle] = useState([]);
  const active = liked.includes(scene);
  const move = (step) => set((current) => (current + step + scenes.length) % scenes.length);
  return (
    <main className="foundation safe-area" data-wide={wide}>
      <section className="device-stage">
        <article
          className="device"
          style={{ backgroundImage: "url(" + scenes[scene][0] + ")" }}
          aria-label={scenes[scene][1]}
        >
          <div className="sensor" />
          <div className="safe-content" data-guides={guides}>
            <header>
              <span>{scenes[scene][1]}</span>
              <button
                aria-pressed={active}
                aria-label="Favorite"
                onClick={() =>
                  toggle(active ? liked.filter((entry) => entry !== scene) : [...liked, scene])
                }
              >
                <Heart size={15} fill={active ? "#ff6f7e" : "none"} />
              </button>
            </header>
            <div className="photo-steps">
              <button aria-label="Previous photograph" onClick={() => move(-1)}>
                <ChevronLeft size={16} />
              </button>
              <output>
                {scene + 1} of {scenes.length}
              </output>
              <button aria-label="Next photograph" onClick={() => move(1)}>
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
          <div className="home-line" />
        </article>
      </section>
      <footer className="controls">
        <button aria-pressed={guides} onClick={() => mark(!guides)}>
          <PanelTop size={14} />
          Safe area
        </button>
        <button aria-label="Rotate viewport" onClick={() => rotate(!wide)}>
          <Smartphone size={14} />
          {wide ? "Portrait" : "Landscape"}
        </button>
      </footer>
    </main>
  );
}
