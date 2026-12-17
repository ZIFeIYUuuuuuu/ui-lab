import React from "react";
import { mountReactDemo } from "../../_shared/mount-react.jsx";
import "../../_shared/tailwind-stage.css";
import * as C from "./expandable-screen.tsx";
window.React = React;
const photos = [
  new URL("./assets/1501785888041-af3ef285b470.jpg", import.meta.url).href,
];
function Demo() {
  return (
    <C.ExpandableScreen>
      <C.ExpandableScreenTrigger>
        <img
          className="h-44 w-72 rounded-3xl object-cover shadow-xl"
          src={photos[0]}
          alt="View landscape"
        />
      </C.ExpandableScreenTrigger>
      <C.ExpandableScreenContent className="bg-black">
        <img
          className="absolute inset-0 size-full object-cover"
          src={photos[0]}
          alt="Landscape"
        />
      </C.ExpandableScreenContent>
    </C.ExpandableScreen>
  );
}
mountReactDemo(Demo);
