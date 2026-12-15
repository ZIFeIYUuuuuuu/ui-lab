import React from "react";
import { mountReactDemo } from "../../_shared/mount-react.jsx";
import "../../_shared/tailwind-stage.css";
import { AnimatedNumber } from "./animated-number.tsx";
import { Minus, Plus } from "lucide-react";
window.React = React;
function Demo() {
  const [v, set] = React.useState(1250);
  return (
    <div className="flex items-center gap-5">
      <button
        aria-label="Decrease"
        className="rounded-full border border-zinc-300 p-3"
        onClick={() => set(v - 100)}
      >
        <Minus />
      </button>
      <AnimatedNumber
        className="min-w-36 text-center text-5xl font-medium tracking-tight"
        value={v}
      />
      <button
        aria-label="Increase"
        className="rounded-full bg-black p-3 text-white"
        onClick={() => set(v + 100)}
      >
        <Plus />
      </button>
    </div>
  );
}
mountReactDemo(Demo);
