import React from "react";
import { mountReactDemo } from "../../_shared/mount-react.jsx";
import "../../_shared/tailwind-stage.css";
import * as C from "./floating-panel.tsx";
window.React = React;
function Demo() {
  return (
    <div className="w-60">
      <C.FloatingPanelRoot>
        <C.FloatingPanelTrigger
          title="Quick note"
          className="w-full justify-center"
        >
          Quick note
        </C.FloatingPanelTrigger>
        <C.FloatingPanelContent className="w-60">
          <C.FloatingPanelTextarea
            className="h-14 w-full px-4"
            id="quick-note"
          />
        </C.FloatingPanelContent>
      </C.FloatingPanelRoot>
    </div>
  );
}
mountReactDemo(Demo);
