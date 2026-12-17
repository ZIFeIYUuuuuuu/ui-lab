import React from "react";
import { mountReactDemo } from "../../_shared/mount-react.jsx";
import { ShinyButton } from "./shiny-button.tsx";

globalThis.React = React;
function Demo() {
  return <ShinyButton>Shiny Button</ShinyButton>;
}

mountReactDemo(Demo);
