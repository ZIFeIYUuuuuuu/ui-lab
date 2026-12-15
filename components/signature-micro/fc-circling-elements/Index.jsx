import React from "react";
import Demo from "./circling-elements.tsx";
globalThis.React ??= React;
const photos = [
  new URL("./assets/0.jpg", import.meta.url).href,
  new URL("./assets/1.jpg", import.meta.url).href,
  new URL("./assets/2.jpg", import.meta.url).href,
  new URL("./assets/3.jpg", import.meta.url).href,
  new URL("./assets/4.jpg", import.meta.url).href,
  new URL("./assets/5.jpg", import.meta.url).href,
];
export default function Index() {
  const size = Math.min(innerWidth, innerHeight);
  return (
    <>
      <style>{`#root{padding:0;display:block;min-height:0}main{position:relative;width:100vw;height:100dvh;overflow:hidden;display:grid;place-items:center;background:#f4f2ec;color:#191a21;font-family:Arial,sans-serif;user-select:none}@keyframes circling{0%{transform:rotate(calc(var(--circling-direction, 1) * (var(--circling-offset) * 1deg))) translate(calc(var(--circling-radius) * 1px), 0) rotate(calc(var(--circling-direction, 1) * (var(--circling-offset) * -1deg)))}100%{transform:rotate(calc(var(--circling-direction, 1) * (360deg + (var(--circling-offset) * 1deg)))) translate(calc(var(--circling-radius) * 1px), 0) rotate(calc(var(--circling-direction, 1) * (-360deg + (var(--circling-offset) * -1deg))))}}`}</style>
      <main>
        <b className="absolute text-[6vmin] tracking-tighter">Orbit</b>
        <Demo radius={size * 0.34} duration={22} pauseOnHover>
          {photos.map((src) => (
            <img
              key={src}
              src={src}
              alt="山野"
              className="size-[24vmin] max-w-none rounded-full object-cover"
            />
          ))}
        </Demo>
      </main>
    </>
  );
}
