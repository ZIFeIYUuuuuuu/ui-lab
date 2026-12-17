import React from "react";
import { createRoot } from "react-dom/client";
import C from "./index.tsx";
Object.assign(window, { React });
const photos = [{"id": "0", "title": "Stillwater", "alt": "Stillwater", "image": "./assets/1470770841072-f978cf4d019e.jpg", "src": "./assets/1470770841072-f978cf4d019e.jpg"}, {"id": "1", "title": "Summit", "alt": "Summit", "image": "./assets/1464822759023-fed622ff2c3b.jpg", "src": "./assets/1464822759023-fed622ff2c3b.jpg"}, {"id": "2", "title": "Canopy", "alt": "Canopy", "image": "./assets/1441974231531-c6227db76b6e.jpg", "src": "./assets/1441974231531-c6227db76b6e.jpg"}, {"id": "4", "title": "Pacific", "alt": "Pacific", "image": "./assets/1507525428034-b723cf961d3e.jpg", "src": "./assets/1507525428034-b723cf961d3e.jpg"}];
function Demo() {
  return (<C className="h-[76vh] w-[92vw]" items={photos} showLabelsWhenCollapsed={false}/>);
}
createRoot(document.querySelector("main")!).render(<Demo />);
