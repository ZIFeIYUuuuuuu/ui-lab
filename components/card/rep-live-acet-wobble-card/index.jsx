import React from "react";
import photo from "./assets/photo.webp";

import noise from "./assets/noise.webp";
function shift(el, x, y, k) {
  const content = el.firstElementChild.firstElementChild;
  for (const node of [el, content])
    node.style.transition = "transform .1s ease-out";
  el.style.transform = `translate(${x}px,${y}px)`;
  content.style.transform = `translate(${-x}px,${-y}px) scale(${k})`;
}
function move(e) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const el = e.currentTarget,
    b = el.getBoundingClientRect();
  shift(
    el,
    (((e.clientX - b.left) / b.width - 0.5) * el.offsetWidth) / 20,
    (((e.clientY - b.top) / b.height - 0.5) * el.offsetHeight) / 20,
    1.03,
  );
}
function reset(e) {
  shift(e.currentTarget, 0, 0, 1);
}
export default function Wobble() {
  return (
    <div className="grid grid-cols-3 gap-4 max-w-7xl mx-auto w-full">
      <section
        onPointerMove={move}
        onPointerLeave={reset}
        className="mx-auto w-full relative rounded-2xl overflow-hidden col-span-2 h-full bg-pink-800 min-h-[300px]"
      >
        <div className="relative  h-full [background-image:radial-gradient(88%_100%_at_top,rgba(255,255,255,0.5),rgba(255,255,255,0))]  mx-0 rounded-2xl overflow-hidden">
          <div className="h-full py-20 px-10">
            <div
              style={{
                backgroundImage: "url(" + noise + ")",
                backgroundSize: "30%",
              }}
              className="absolute inset-0 w-full h-full scale-[1.2] transform opacity-10 [mask-image:radial-gradient(#fff,transparent,75%)]"
            ></div>
            <div className="max-w-xs">
              <h2 className="text-left text-balance text-3xl font-semibold tracking-[-0.015em] text-white">
                Gippity AI powers the entire universe
              </h2>
              <p className="mt-4 text-left  text-base/6 text-neutral-200">
                With over 100,000 mothly active bot users, Gippity AI is the
                most popular AI platform for developers.
              </p>
            </div>
            <img
              src={photo}
              width="500"
              height="500"
              alt="linear demo image"
              className="absolute -right-[40%] grayscale filter -bottom-10 object-contain rounded-2xl"
            />
          </div>
        </div>
      </section>
      <section
        onPointerMove={move}
        onPointerLeave={reset}
        className="mx-auto w-full bg-indigo-800 relative rounded-2xl overflow-hidden col-span-1 min-h-[300px]"
      >
        <div className="relative  h-full [background-image:radial-gradient(88%_100%_at_top,rgba(255,255,255,0.5),rgba(255,255,255,0))]  mx-0 rounded-2xl overflow-hidden">
          <div className="h-full py-20 px-10">
            <div
              style={{
                backgroundImage: "url(" + noise + ")",
                backgroundSize: "30%",
              }}
              className="absolute inset-0 w-full h-full scale-[1.2] transform opacity-10 [mask-image:radial-gradient(#fff,transparent,75%)]"
            ></div>
            <h2 className="max-w-80  text-left text-balance text-3xl font-semibold tracking-[-0.015em] text-white">
              No shirt, no shoes, no weapons.
            </h2>
            <p className="mt-4 max-w-[26rem] text-left  text-base/6 text-neutral-200">
              If someone yells “stop!”, goes limp, or taps out, the fight is
              over.
            </p>
          </div>
        </div>
      </section>
      <section
        onPointerMove={move}
        onPointerLeave={reset}
        className="mx-auto w-full relative rounded-2xl overflow-hidden col-span-3 bg-blue-900 min-h-[300px]"
      >
        <div className="relative  h-full [background-image:radial-gradient(88%_100%_at_top,rgba(255,255,255,0.5),rgba(255,255,255,0))]  mx-0 rounded-2xl overflow-hidden">
          <div className="h-full py-20 px-10">
            <div
              style={{
                backgroundImage: "url(" + noise + ")",
                backgroundSize: "30%",
              }}
              className="absolute inset-0 w-full h-full scale-[1.2] transform opacity-10 [mask-image:radial-gradient(#fff,transparent,75%)]"
            ></div>
            <div className="max-w-sm">
              <h2 className="max-w-sm max-w-lg  text-left text-balance text-3xl font-semibold tracking-[-0.015em] text-white">
                Signup for blazing-fast cutting-edge state of the art Gippity AI
                wrapper today!
              </h2>
              <p className="mt-4 max-w-[26rem] text-left  text-base/6 text-neutral-200">
                With over 100,000 mothly active bot users, Gippity AI is the
                most popular AI platform for developers.
              </p>
            </div>
            <img
              src={photo}
              width="500"
              height="500"
              alt="linear demo image"
              className="absolute -right-[20%] -bottom-10 object-contain rounded-2xl"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
