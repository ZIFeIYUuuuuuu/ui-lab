import React from "react";
import { mountReactDemo } from "../../_shared/mount-react.jsx";
import "../../_shared/tailwind-stage.css";
import { GlowEffect } from "./glow-effect.tsx";
import { Sparkles } from "lucide-react";
window.React = React;
function Demo() {
  const [v, set] = React.useState(true);
  return (
    <div className="relative rounded-full">
      <GlowEffect
        mode={v ? "rotate" : "breathe"}
        colors={["#818cf8", "#f472b6", "#67e8f9", "#c084fc"]}
        className="rounded-full"
        scale={1.08}
      />
      <button
        onClick={() => set(!v)}
        className="relative flex items-center gap-2 rounded-full bg-zinc-950 px-7 py-4 text-white"
      >
        <Sparkles size={18} />
        {v ? "Aurora" : "Breathe"}
      </button>
    </div>
  );
}
mountReactDemo(Demo, { stage: "dark" });
