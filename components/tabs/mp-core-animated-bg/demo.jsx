import React from "react";
import { mountReactDemo } from "../../_shared/mount-react.jsx";
import "../../_shared/tailwind-stage.css";
import { AnimatedBackground } from "./animated-background.tsx";
window.React = React;
function Demo() {
  return (
    <div className="flex rounded-full bg-zinc-200/70 p-1">
      <AnimatedBackground
        defaultValue="Week"
        className="rounded-full bg-white shadow-sm"
      >
        {["Day", "Week", "Month", "Year"].map((x) => (
          <button
            key={x}
            data-id={x}
            className="px-4 py-2 text-sm font-medium text-zinc-500 data-[checked=true]:text-black"
          >
            {x}
          </button>
        ))}
      </AnimatedBackground>
    </div>
  );
}
mountReactDemo(Demo);
