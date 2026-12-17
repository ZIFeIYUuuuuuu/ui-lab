import React from "react";
import { mountReactDemo } from "../../_shared/mount-react.jsx";
import "../../_shared/tailwind-stage.css";
import * as C from "./dynamic-island.tsx";
window.React = React;
function Player() {
  const { state, setSize } = C.useDynamicIslandSize();
  const small = state.size === "default";
  return (
    <C.DynamicIsland id="music">
      <button
        className="size-full text-sm text-white"
        onClick={() => setSize(small ? "large" : "default")}
      >
        {small ? "♫  Now playing" : "Ⅱ　Northern Lights　 2:41"}
      </button>
    </C.DynamicIsland>
  );
}
function Demo() {
  return (
    <C.DynamicIslandProvider>
      <Player />
    </C.DynamicIslandProvider>
  );
}
mountReactDemo(Demo);
