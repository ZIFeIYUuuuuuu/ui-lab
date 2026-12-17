import React from "react";
import { createRoot } from "react-dom/client";
import C from "./index.tsx";
Object.assign(window, { React });
function Demo() {
  return (<C text="Gravity" className="text-[min(16vw,106px)] font-bold tracking-tight"/>);
}
createRoot(document.querySelector("main")!).render(<Demo />);
