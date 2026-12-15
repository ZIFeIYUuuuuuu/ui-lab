import React from "react";
import { Diamond } from "lucide-react";
import PixelCard from "./PixelCard.jsx";

export default function Index() {
  return (
    <PixelCard
      variant="blue"
      style={{ width: "min(65vw, 300px)", height: "min(72vh, 340px)" }}
    >
      <Diamond size={46} strokeWidth={1.4} />
    </PixelCard>
  );
}
