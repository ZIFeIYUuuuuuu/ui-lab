import React from "react";
import { mountReactDemo } from "../../_shared/mount-react.jsx";
import { WordRotate } from "./word-rotate.tsx";

globalThis.React = React;
function Demo() {
  return <WordRotate words={['Design','Build','Launch']} className="text-6xl font-bold"/>;
}

mountReactDemo(Demo);
