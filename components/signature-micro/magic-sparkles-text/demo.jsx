import React from "react";
import { mountReactDemo } from "../../_shared/mount-react.jsx";
import { SparklesText } from "./sparkles-text.tsx";

globalThis.React = React;
function Demo() {
  return <SparklesText>Sparkles</SparklesText>;
}

mountReactDemo(Demo);
