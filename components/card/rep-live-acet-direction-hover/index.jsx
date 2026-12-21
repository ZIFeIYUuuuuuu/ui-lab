import React from "react";
import photo from "./assets/photo.jpg";

export default function Direction() {
  const [[x, y], setOffset] = React.useState([0, 0]);
  function enter(e) {
    const b = e.currentTarget.getBoundingClientRect(),
      dx = e.clientX - b.x - b.width / 2,
      dy = e.clientY - b.y - b.height / 2;
    setOffset(
      Math.abs(dx) > Math.abs(dy)
        ? [20 * Math.sign(dx), 0]
        : [0, 20 * Math.sign(dy)],
    );
  }
  function slide(k) {
    return matchMedia("(prefers-reduced-motion: reduce)").matches
      ? {}
      : {
          transform: `translate(${x * k}px,${y * k}px)`,
          transition: "transform .4s ease-out,opacity .3s",
        };
  }
  return (
    <div className="h-[40rem] relative  flex items-center justify-center">
      <div
        onPointerEnter={enter}
        onPointerLeave={() => setOffset([0, 0])}
        className="h-96 w-96 bg-transparent rounded-lg overflow-hidden group/card relative"
      >
        <div className="relative h-full w-full">
          <div className="group-hover/card:block hidden absolute inset-0 w-full h-full bg-black/40 z-10 transition duration-500"></div>
          <div
            style={slide(-1)}
            className="h-full w-full relative bg-gray-50 dark:bg-black"
          >
            <img
              alt="image"
              className="h-full w-full object-cover scale-[1.15]"
              width="1000"
              height="1000"
              src={photo}
            />
          </div>
          <div
            style={{ ...slide(1), opacity: x || y ? 1 : 0 }}
            className="text-white absolute bottom-4 left-4 z-40"
          >
            <p className="font-bold text-xl">In the mountains</p>
            <p className="font-normal text-sm">$1299 / night</p>
          </div>
        </div>
      </div>
    </div>
  );
}
