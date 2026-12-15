import React from "react";
import { AudioLines } from "lucide-react";
import SpotlightCard from "./SpotlightCard.jsx";

export default function Index() {
  return (
    <SpotlightCard
      spotlightColor="rgba(96, 165, 250, 0.6)"
      intensity={0.4}
      style={{ width: 240 }}
    >
      <AudioLines size={38} />
      <h2>Sound Library</h2>Field recordings · Vol. 01
    </SpotlightCard>
  );
}
