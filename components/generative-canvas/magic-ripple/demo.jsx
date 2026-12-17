import React from "react";
import { mountReactDemo } from "../../_shared/mount-react.jsx";
import { Ripple } from "./ripple.tsx";

globalThis.React = React;
function Demo() {
  return <Ripple mainCircleSize={110}/>;
}

mountReactDemo(Demo);
