import React, { useState } from "react";
import { mountReactDemo } from "../../_shared/mount-react.jsx";
import "../../_shared/tailwind-stage.css";
import * as C from "./side-panel.tsx";
window.React = React;
function Demo() {
  const [open, setOpen] = useState(false);
  return (
    <div className="w-full text-white">
      <C.SidePanel
        panelOpen={open}
        handlePanelOpen={() => setOpen(!open)}
        renderButton={(toggle) => (
          <button className="p-3" onClick={toggle}>
            {open ? "−" : "+"} Project files
          </button>
        )}
      >
        <div className="grid gap-3 px-7 pb-7 text-sm text-zinc-300">
          <span>01　Research</span>
          <span>02　Design</span>
          <span>03　Production</span>
        </div>
      </C.SidePanel>
    </div>
  );
}
mountReactDemo(Demo);
