import React from "react";
import { mountReactDemo } from "../../_shared/mount-react.jsx";
import "../../_shared/tailwind-stage.css";
import { Magnetic } from "./magnetic.tsx";
import { Heart } from "lucide-react";
window.React = React;
function Demo() {
  const [v, set] = React.useState(false);
  return (
    <Magnetic actionArea="global" range={140} intensity={0.3}>
      <button
        className="flex items-center gap-2 rounded-full bg-zinc-950 px-7 py-4 text-white"
        onClick={() => set(!v)}
      >
        <Heart size={18} fill={v ? "#fb7185" : "none"} />
        {v ? "Saved" : "Save"}
      </button>
    </Magnetic>
  );
}
mountReactDemo(Demo);
