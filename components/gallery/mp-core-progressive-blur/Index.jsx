import React from "react";
import { ProgressiveBlur } from "./progressive-blur.tsx";
import photo from "./assets/lake.jpg";

export default function Index() {
  const [active, toggle] = React.useReducer(value => !value, false);
  return (
    <button onClick={toggle} aria-pressed={!active} className="relative overflow-hidden rounded-2xl shadow-lg">
      <img src={photo} alt="Lakeside cabin" className="w-[min(84vw,110vh,440px)]" />
      {!active && <ProgressiveBlur className="absolute inset-x-0 bottom-0 h-2/3" blurIntensity={1.6} />}
      <span className="absolute bottom-5 left-6 text-2xl text-white drop-shadow-lg">Still waters</span>
    </button>
  );
}
