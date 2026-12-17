import React from "react";
import { mountReactDemo } from "../../_shared/mount-react.jsx";
import "../../_shared/tailwind-stage.css";
import * as C from "./dock.tsx";
window.React = React;
const photos = [
  new URL("./assets/1462331940025-496dfbfc7564.jpg", import.meta.url).href,
  new URL("./assets/1470071459604-3b5ec3a7fe05.jpg", import.meta.url).href,
  new URL("./assets/1472214103451-9374bd1c798e.jpg", import.meta.url).href,
  new URL("./assets/1501785888041-af3ef285b470.jpg", import.meta.url).href,
  new URL("./assets/1518837695005-2083093ee35b.jpg", import.meta.url).href,
];
function Demo() {
  return (
    <div className="relative h-24 w-full">
      <C.Dock className="left-1/2 translate-x-0">
        {photos.map((src, i) => (
          <C.DockCard key={src} id={String(i)}>
            <C.DockCardInner id={String(i)} src={src}>
              <span>✓</span>
            </C.DockCardInner>
          </C.DockCard>
        ))}
      </C.Dock>
    </div>
  );
}
mountReactDemo(Demo);
