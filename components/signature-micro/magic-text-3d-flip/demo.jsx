import React from "react";
import { mountReactDemo } from "../../_shared/mount-react.jsx";
import Text3DFlip from "./text-3d-flip.tsx";

globalThis.React = React;
function Demo() {
  return <Text3DFlip className="text-6xl font-bold">Hover me</Text3DFlip>;
}

mountReactDemo(Demo);
