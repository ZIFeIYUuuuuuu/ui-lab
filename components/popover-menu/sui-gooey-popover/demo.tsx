import React from "react";
import { createRoot } from "react-dom/client";
import C from "./index.tsx";
Object.assign(window, { React });
function Demo() {
  return (<C trigger={<span className="text-2xl text-white">+</span>} contentWidth={202}><div className="text-white"><strong>Quick note</strong><p className="text-sm text-white/70">Drag to rearrange layers.</p></div></C>);
}
createRoot(document.querySelector("main")!).render(<Demo />);
