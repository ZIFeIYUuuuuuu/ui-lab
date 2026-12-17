import React, { useState } from "react";
import { Minus, Plus } from "lucide-react";
const photo4 = new URL("./assets/4.jpg", import.meta.url).href;
const photo5 = new URL("./assets/5.jpg", import.meta.url).href;
const photo6 = new URL("./assets/6.jpg", import.meta.url).href;
export default function Demo() {
  const [active, setActive] = useState(0);
  const items = ["Scout locations", "Plan the ascent", "Find quiet trails"];
  return (
    <main className="tailark-feature-tabs">
      <section>
        <small>FIELD GUIDE / 01</small>
        <h1>Go further.</h1>
        {items.map((t, i) => (
          <div key={t}>
            <button
              className="item spread"
              aria-expanded={active === i}
              onClick={() => setActive(i)}
            >
              {t}
              {active === i ? <Minus /> : <Plus />}
            </button>
            {active === i && (
              <p className="fade">
                {
                  [
                    "Save lakeside viewpoints in a shared map.",
                    "Compare elevation and daylight before departure.",
                    "Discover forest paths away from the crowds.",
                  ][i]
                }
              </p>
            )}
          </div>
        ))}
      </section>
      <figure>
        <img
          key={active}
          className="fade"
          src={[photo4, photo5, photo6][active]}
          alt={items[active]}
        />
        <b>0{active + 1} / 03</b>
      </figure>
    </main>
  );
}
