import { useState } from "react";
import { GlassSlideToConfirm } from "./glass-slide-to-confirm";
import photo from "./assets/0.jpg";

export default function Preview() {
  const [color, setColor] = useState(false);
  return (
    <figure className="relative isolate flex h-[min(84dvh,440px)] w-[min(92vw,460px)] items-end justify-center overflow-hidden rounded-[28px] p-4">
      <img
        className="absolute inset-0 -z-10 size-full object-cover motion-safe:transition-[filter] motion-safe:duration-700"
        src={photo}
        alt="Breaking wave at sunset"
        style={{ filter: color ? "none" : "grayscale(1)" }}
      />
      <GlassSlideToConfirm
        mirror
        className="w-full max-w-80"
        size="lg"
        resetAfter={800}
        successLabel={color ? "Color restored" : "Monochrome"}
        onConfirm={() => setColor((previous) => !previous)}
      >
        {color ? "Slide for monochrome" : "Slide to reveal color"}
      </GlassSlideToConfirm>
    </figure>
  );
}
