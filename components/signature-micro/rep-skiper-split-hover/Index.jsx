import React from "react";
import "../../_shared/tailwind-stage.css";
import "./styles.css";
import { ArrowUpRight } from "lucide-react";
export default function Index() {
  return (
    <button className="split-hover flex" aria-label="Discover">
      {[..."Discover"].map((c, i) => (
        <span key={i}>
          <b style={{ transitionDelay: i * 35 + "ms" }}>
            {c}
            <i aria-hidden="true">{c}</i>
          </b>
        </span>
      ))}
      <ArrowUpRight />
    </button>
  );
}
