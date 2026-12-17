import React from "react";
import { mountReactDemo } from "../../_shared/mount-react.jsx";
import "../../_shared/tailwind-stage.css";
import * as C from "./morph-surface.tsx";
window.React = React;
function Demo() {
  return (
    <C.MorphSurface
      expandedWidth={340}
      expandedHeight={200}
      triggerLabel="Feedback"
      onSubmit={(data) =>
        localStorage.setItem(
          "cult-feedback",
          JSON.stringify(Object.fromEntries(data)),
        )
      }
    />
  );
}
mountReactDemo(Demo);
