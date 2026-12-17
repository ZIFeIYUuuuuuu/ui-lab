import React from "react";
import { createRoot } from "react-dom/client";
import C from "./index.tsx";
Object.assign(window, { React });
const photos = [{"id": "6", "title": "Portrait", "alt": "Portrait", "image": "./assets/1534528741775-53994a69daeb.jpg", "src": "./assets/1534528741775-53994a69daeb.jpg"}];
function Demo() {
  return (<C avatarUrl={photos[0].src} authorName="Maya" avatarAlt="Maya" width={248} message="Could we keep the horizon visible in the smaller crop?" />);
}
createRoot(document.querySelector("main")!).render(<Demo />);
