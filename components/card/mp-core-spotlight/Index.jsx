import React from "react";
import { Spotlight } from "./spotlight.tsx";

export default function Index() {
  return (
    <div className="relative grid h-52 w-[min(82vw,360px)] place-items-center overflow-hidden rounded-3xl bg-zinc-950 text-white">
      <Spotlight className="bg-[radial-gradient(circle_at_center,#a5b4fc,#3b82f6_40%,transparent_75%)]" />
      <span className="relative text-3xl font-medium tracking-tight">Spotlight</span>
    </div>
  );
}
