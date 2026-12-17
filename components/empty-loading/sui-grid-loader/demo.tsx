import React from "react";
import { createRoot } from "react-dom/client";
import C from "./index.tsx";
Object.assign(window, { React });
function Demo() {
  return (<C mode="sequence" sequence={["diamond","cross","checkerboard","frame"]} color="blue" size="xl"/>);
}
createRoot(document.querySelector("main")!).render(<Demo />);
