import React from "react";
import { mountReactDemo } from "../../_shared/mount-react.jsx";
import "../../_shared/tailwind-stage.css";
import * as C from "./apple-iphone-17-pro.tsx";
window.React = React;
const photos = [
  new URL("./assets/1519681393784-d120267933ba.jpg", import.meta.url).href,
];
function Demo() {
  return (
    <div className="phone">
      <C.default>
        <img
          className="absolute inset-0 h-full w-full object-cover"
          src={photos[0]}
          alt="Mountain ridge"
        />
      </C.default>
    </div>
  );
}
mountReactDemo(Demo);
