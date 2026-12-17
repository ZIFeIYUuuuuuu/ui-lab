import React from "react";
import { mountReactDemo } from "../../_shared/mount-react.jsx";
import "../../_shared/tailwind-stage.css";
import * as C from "./shift-card.tsx";
window.React = React;
const photos = [
  new URL("./assets/1470252649378-9c29740c9fa8.jpg", import.meta.url).href,
];
function Demo() {
  return (
    <div className="shift">
      <C.ShiftCard
        className="bg-white"
        topContent={<strong>Field notes · 01</strong>}
        topAnimateContent={
          <p className="text-zinc-500">A photographic journal</p>
        }
        middleContent={
          <img
            className="h-44 w-full rounded-xl object-cover"
            alt="Landscape"
            src={photos[0]}
          />
        }
        bottomContent={
          <div className="bg-white px-4">
            <strong>Into the wild</strong>
            <img
              className="mt-3 h-32 w-full rounded-lg object-cover"
              alt="Landscape detail"
              src={photos[0]}
            />
          </div>
        }
      />
    </div>
  );
}
mountReactDemo(Demo);
