import React from "react";
import { mountReactDemo } from "../../_shared/mount-react.jsx";
import "../../_shared/tailwind-stage.css";
import * as C from "./apple-pro-display-xdr.tsx";
window.React = React;
function Demo() {
  return (
    <div className="display">
      <C.default className="min-h-0 p-0" />
    </div>
  );
}
mountReactDemo(Demo);
