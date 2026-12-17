import React from "react";
import "../../_shared/tailwind-stage.css";
import "./styles.css";
import { ArrowRight } from "lucide-react";
export default function Index() {
  function position(e) {
    const b = e.currentTarget,
      r = b.getBoundingClientRect();
    b.style.setProperty("--x", e.clientX - r.left + "px");
    b.style.setProperty("--y", e.clientY - r.top + "px");
  }
  return (
    <button
      onPointerEnter={position}
      onPointerLeave={position}
      className="liquid-fill relative overflow-hidden"
    >
      <span className="flex gap-5 items-center relative">
        Explore more <ArrowRight />
      </span>
    </button>
  );
}
