import React from "react";
import ReflectiveCard from "./ReflectiveCard.jsx";
export default function Index() {
  return (
    <div style={{ zoom: Math.min(0.92, window.innerHeight / 565) }}>
      <ReflectiveCard />
    </div>
  );
}
