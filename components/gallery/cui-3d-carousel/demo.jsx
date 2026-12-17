import React from "react";
import { mountReactDemo } from "../../_shared/mount-react.jsx";
import "../../_shared/tailwind-stage.css";
import * as C from "./three-d-carousel.tsx";
window.React = React;
function Demo() {
  return (
    <div className="carousel w-full">
      <C.default />
    </div>
  );
}
mountReactDemo(Demo);
