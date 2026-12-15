import React from "react";
import { Tilt } from "./tilt.tsx";
import photo from "./assets/peak.jpg";

export default function Index() {
  return (
    <Tilt className="rounded-2xl bg-white p-2 shadow-xl">
      <img className="w-[min(76vw,92vh,380px)] rounded-xl" src={photo} alt="Snow-covered mountain peak" />
    </Tilt>
  );
}
