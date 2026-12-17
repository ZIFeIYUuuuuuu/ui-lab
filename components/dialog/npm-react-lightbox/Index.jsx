import React, { useState } from "react";
import Lightbox from "yet-another-react-lightbox";
import Zoom from "yet-another-react-lightbox/plugins/zoom";
import "yet-another-react-lightbox/styles.css";

import photo11 from "./assets/1519681393784-d120267933ba.jpg";
import photo7 from "./assets/1493246507139-91e8fad9978e.jpg";
import photo1 from "./assets/1464822759023-fed622ff2c3b.jpg";
const images = [photo11, photo7, photo1];
import "./demo.css";
export default function Demo() {
  const [index, set] = useState(-1);
  return (
    <main>
      <header>
        Alpine studies <small>03 frames</small>
      </header>
      <section>
        {images.map((src, i) => (
          <button key={src} onClick={() => set(i)}>
            <img src={src} alt={"Open landscape " + (i + 1)} />
          </button>
        ))}
      </section>
      <Lightbox
        plugins={[Zoom]}
        open={index >= 0}
        index={Math.max(index, 0)}
        close={() => set(-1)}
        slides={images.map((src) => ({ src }))}
      />
    </main>
  );
}
