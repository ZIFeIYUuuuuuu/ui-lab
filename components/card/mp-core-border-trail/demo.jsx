import React from "react";
import { mountReactDemo } from "../../_shared/mount-react.jsx";
import "../../_shared/tailwind-stage.css";
import { BorderTrail } from "./border-trail.tsx";
import { Cloud } from "lucide-react";
window.React = React;
function Demo() {
  return (
    <div className="relative flex items-center gap-3 rounded-2xl bg-zinc-900 px-8 py-5 text-white">
      <BorderTrail size={86} className="bg-cyan-300" />
      <Cloud size={20} />
      Syncing library…
    </div>
  );
}
mountReactDemo(Demo, { stage: "dark" });
