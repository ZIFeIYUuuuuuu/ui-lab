import React from "react";
import { Orbit } from "lucide-react";
import BorderGlow from "./BorderGlow.jsx";

export default function Index() {
  return (
    <BorderGlow>
      <div style={{ padding: 30, width: 245 }}>
        <Orbit size={36} color="#c7b5ff" />
        <h2>Orbit Studio</h2>Explore the edge
      </div>
    </BorderGlow>
  );
}
