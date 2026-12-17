import React from "react";
import { createRoot } from "react-dom/client";
import C from "./index.tsx";
Object.assign(window, { React });
function Demo() {
  return (<C className="rounded-full bg-neutral-950 px-7 py-4 text-white">Come closer ↗</C>);
}
createRoot(document.querySelector("main")!).render(<Demo />);
