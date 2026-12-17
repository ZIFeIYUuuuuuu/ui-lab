import React from "react";
import { mountReactDemo } from "../../_shared/mount-react.jsx";
import { ShimmerButton } from "./shimmer-button.tsx";

globalThis.React = React;
function Demo() {
  return <ShimmerButton>Start exploring</ShimmerButton>;
}

mountReactDemo(Demo);
