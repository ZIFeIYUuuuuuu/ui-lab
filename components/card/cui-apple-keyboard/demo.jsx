import React from "react";
import { mountReactDemo } from "../../_shared/mount-react.jsx";
import "../../_shared/tailwind-stage.css";
import * as C from "./apple-keyboard.tsx";
window.React = React;
function Demo() {
  return (
    <div className="keys">
      <C.AppleKeyboard />
    </div>
  );
}
mountReactDemo(Demo);
