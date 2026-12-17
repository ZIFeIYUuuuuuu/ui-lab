import React from "react";
import { mountReactDemo } from "../../_shared/mount-react.jsx";
import { TextAnimate } from "./text-animate.tsx";

globalThis.React = React;
function Demo() {
  return <TextAnimate animation="blurInUp" by="character" className="text-5xl font-bold">Hello, world.</TextAnimate>;
}

mountReactDemo(Demo);
