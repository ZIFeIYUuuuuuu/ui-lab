import React from "react";
import { mountReactDemo } from "../../_shared/mount-react.jsx";
import { Backlight } from "./backlight.tsx";

globalThis.React = React;
function Demo() {
  return <Backlight><img className="w-[min(68vw,90vh,460px)] rounded-xl" src="./assets/backlight.jpg" alt="Mountain summit"/></Backlight>;
}

mountReactDemo(Demo);
