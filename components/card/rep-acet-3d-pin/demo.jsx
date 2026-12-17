import React, { useState } from "react";
import "./styles.css";
import * as Icon from "lucide-react";
const photos = [new URL("./assets/0.jpg", import.meta.url).href];
export default function Demo() {
  const [active, set] = useState(false);
  return (
    <section className="rep-acet-3d-pin">
      <button onClick={() => set(!active)} aria-pressed={active}>
        <div className="panel">
          <h2>Alpine Station</h2>
          <p>Dolomites, Italy · 3,343 m</p>
          <img src={photos[0]} alt="Snowy mountain summit" />
        </div>
        <aside>
          <span className="pill">
            <Icon.MapPin size={14} />
            46°26′ N 11°51′ E
          </span>
          <i />
          <i />
          <i />
        </aside>
      </button>
    </section>
  );
}
