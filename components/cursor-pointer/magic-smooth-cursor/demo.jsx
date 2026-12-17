import React from "react";
import { mountReactDemo } from "../../_shared/mount-react.jsx";
import { SmoothCursor } from "./smooth-cursor.tsx";

globalThis.React = React;
function Demo() {
  return <><SmoothCursor/><span className="text-2xl font-semibold">Move your cursor</span></>;
}

mountReactDemo(Demo);
