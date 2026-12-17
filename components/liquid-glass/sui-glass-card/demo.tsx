import React from "react";
import { createRoot } from "react-dom/client";
import C from "./index.tsx";
Object.assign(window, { React });
const photos = [{"id": "0", "title": "Stillwater", "alt": "Stillwater", "image": "./assets/1470770841072-f978cf4d019e.jpg", "src": "./assets/1470770841072-f978cf4d019e.jpg"}];
function Demo() {
  return (<C className="p-8 text-white"><small className="tracking-widest">ALPINE JOURNAL　/　01</small><h1 className="mt-10 text-4xl font-medium tracking-tight">Stillwater</h1></C>);
}
createRoot(document.querySelector("main")!).render(<Demo />);
