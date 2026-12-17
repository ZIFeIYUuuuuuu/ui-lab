import React from "react";
import { mountReactDemo } from "../../_shared/mount-react.jsx";
import { RippleButton } from "./ripple-button.tsx";

globalThis.React = React;
function Demo() {
  return <RippleButton className="bg-indigo-600 text-white border-indigo-600 px-7 py-3">Click me</RippleButton>;
}

mountReactDemo(Demo);
