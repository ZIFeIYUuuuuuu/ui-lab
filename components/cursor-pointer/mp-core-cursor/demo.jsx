import React from "react";
import { mountReactDemo } from "../../_shared/mount-react.jsx";
import "../../_shared/tailwind-stage.css";
import { Cursor } from "./cursor.tsx";
const photos = [
  new URL("./assets/1470071459604-3b5ec3a7fe05.jpg", import.meta.url).href,
];
window.React = React;
function Demo() {
  return (
    <div className="relative">
      <img
        className="h-[min(74vh,350px)] w-[min(86vw,560px)] rounded-2xl object-cover"
        src={photos[0]}
        alt="Misty hillside"
      />
      <Cursor attachToParent>
        <div className="grid size-16 place-items-center rounded-full bg-white/85 text-xs font-medium text-black backdrop-blur">
          Explore
        </div>
      </Cursor>
    </div>
  );
}
mountReactDemo(Demo);
