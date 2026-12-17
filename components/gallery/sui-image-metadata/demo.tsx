import React from "react";
import { createRoot } from "react-dom/client";
import C from "./index.tsx";
Object.assign(window, { React });
const photos = [{"id": "0", "title": "Stillwater", "alt": "Stillwater", "image": "./assets/1470770841072-f978cf4d019e.jpg", "src": "./assets/1470770841072-f978cf4d019e.jpg"}];
function Demo() {
  return (<C imageSrc={photos[0].src} filename="Stillwater.jpg" description="Alpine lake" metadata={{by:"Unsplash",created:"—",updated:"—",source:"Unsplash"}}/>);
}
createRoot(document.querySelector("main")!).render(<Demo />);
