import React from "react";
import { createRoot } from "react-dom/client";
import C from "./index.tsx";
Object.assign(window, { React });
const photos = [{"id": "1", "title": "Summit", "alt": "Summit", "image": "./assets/1464822759023-fed622ff2c3b.jpg", "src": "./assets/1464822759023-fed622ff2c3b.jpg"}];
function Demo() {
  return (<C foilOver className="overflow-hidden rounded-2xl shadow-xl"><img className="h-[76vh] w-[min(67vw,330px)] object-cover" src={photos[0].src} alt="Summit"/></C>);
}
createRoot(document.querySelector("main")!).render(<Demo />);
