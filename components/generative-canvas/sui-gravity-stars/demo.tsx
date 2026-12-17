import React from "react";
import { createRoot } from "react-dom/client";
import C from "./index.tsx";
Object.assign(window, { React });
function Demo() {
  return (<C className="h-dvh w-screen" connect count={145}/>);
}
createRoot(document.querySelector("main")!).render(<Demo />);
