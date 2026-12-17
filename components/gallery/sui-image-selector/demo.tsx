import React from "react";
import { createRoot } from "react-dom/client";
import C from "./index.tsx";
Object.assign(window, { React });
const photos = [{"id": "0", "title": "Stillwater", "alt": "Stillwater", "image": "./assets/1470770841072-f978cf4d019e.jpg", "src": "./assets/1470770841072-f978cf4d019e.jpg"}, {"id": "1", "title": "Summit", "alt": "Summit", "image": "./assets/1464822759023-fed622ff2c3b.jpg", "src": "./assets/1464822759023-fed622ff2c3b.jpg"}, {"id": "2", "title": "Canopy", "alt": "Canopy", "image": "./assets/1441974231531-c6227db76b6e.jpg", "src": "./assets/1441974231531-c6227db76b6e.jpg"}, {"id": "3", "title": "Roam", "alt": "Roam", "image": "./assets/1500530855697-b586d89ba3ee.jpg", "src": "./assets/1500530855697-b586d89ba3ee.jpg"}, {"id": "4", "title": "Pacific", "alt": "Pacific", "image": "./assets/1507525428034-b723cf961d3e.jpg", "src": "./assets/1507525428034-b723cf961d3e.jpg"}, {"id": "5", "title": "Mist", "alt": "Mist", "image": "./assets/1470071459604-3b5ec3a7fe05.jpg", "src": "./assets/1470071459604-3b5ec3a7fe05.jpg"}];
function Demo() {
  return (<C selectable images={photos.map((p,id)=>({id,src:p.src}))}/>);
}
createRoot(document.querySelector("main")!).render(<Demo />);
