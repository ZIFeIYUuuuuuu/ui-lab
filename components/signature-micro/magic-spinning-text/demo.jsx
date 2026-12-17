import React from "react";
import { mountReactDemo } from "../../_shared/mount-react.jsx";
import { SpinningText } from "./spinning-text.tsx";

globalThis.React = React;
function Demo() {
  return <SpinningText className="text-lg font-bold" radius={6.5}>MAGIC UI • MAGIC UI • MAGIC UI • </SpinningText>;
}

mountReactDemo(Demo);
