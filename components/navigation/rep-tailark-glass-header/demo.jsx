import React, { useState } from "react";
import { ArrowRight, Mountain } from "lucide-react";
const photo5 = new URL("./assets/5.jpg", import.meta.url).href;
export default function Demo() {
  const [active, setActive] = useState(0);
  const ref = React.useRef(null);
  return (
    <main className="tailark-glass-header">
      <section
        ref={ref}
        onScroll={(e) => setActive(Number(e.currentTarget.scrollTop > 36))}
      >
        <nav className={"spread " + (active ? "float" : "")}>
          <b className="row">
            <Mountain /> Ridge
          </b>
          <button
            onClick={() =>
              ref.current.scrollTo({
                top: active ? 0 : 330,
                behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
                  ? "instant"
                  : "smooth",
              })
            }
          >
            {active ? "Back to top" : "Explore"} <ArrowRight />
          </button>
        </nav>
        <h1>Beyond the ridge.</h1>
        <img src={photo5} alt="Mountain summit" />
        <h2>Alpine expeditions</h2>
        <p>High passes · Small groups · 7 days</p>
      </section>
    </main>
  );
}
