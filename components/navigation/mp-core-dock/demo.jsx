import React from "react";
import { mountReactDemo } from "../../_shared/mount-react.jsx";
import "../../_shared/tailwind-stage.css";
import { Dock, DockIcon, DockItem, DockLabel } from "./dock.tsx";
import { Home, Compass, Heart, Settings } from "lucide-react";
window.React = React;
function Demo() {
  const [v, set] = React.useState(0);
  return (
    <Dock className="items-end bg-zinc-200 pb-2" magnification={68}>
      {[Home, Compass, Heart, Settings].map((Icon, i) => (
        <DockItem
          key={i}
          onClick={() => set(i)}
          className={
            v === i
              ? "rounded-xl bg-black text-white"
              : "rounded-xl bg-white text-black"
          }
        >
          <DockLabel>{["Home", "Explore", "Saved", "Settings"][i]}</DockLabel>
          <DockIcon>
            <Icon className="size-full" />
          </DockIcon>
        </DockItem>
      ))}
    </Dock>
  );
}
mountReactDemo(Demo);
