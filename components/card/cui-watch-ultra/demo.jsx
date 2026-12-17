import React from "react";
import { mountReactDemo } from "../../_shared/mount-react.jsx";
import "../../_shared/tailwind-stage.css";
import * as C from "./apple-watch-ultra.tsx";
window.React = React;
function Demo() {
  return (
    <div className="watch">
      <C.AppleWatchUltra />
    </div>
  );
}
mountReactDemo(Demo);
