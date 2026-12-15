import React from "react";
import { mountReactDemo } from "../../_shared/mount-react.jsx";
import "../../_shared/tailwind-stage.css";
import { InfiniteSlider } from "./infinite-slider.tsx";
import { MapPin } from "lucide-react";
window.React = React;
function Demo() {
  return (
    <InfiniteSlider className="w-[min(90vw,680px)]" speed={55} speedOnHover={8}>
      {["Oslo", "Kyoto", "Lisbon", "Seoul", "Paris", "Zürich", "Berlin"].map(
        (x) => (
          <span
            key={x}
            className="flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-5 py-3 font-medium"
          >
            <MapPin size={16} />
            {x}
          </span>
        ),
      )}
    </InfiniteSlider>
  );
}
mountReactDemo(Demo);
