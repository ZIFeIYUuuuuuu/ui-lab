import React from "react";
import { TextEffect } from "./text-effect.tsx";

export default function Index() {
  const [count, setCount] = React.useState(0);
  return (
    <button className="text-5xl font-semibold tracking-tight" onClick={() => setCount(n => n + 1)}>
      <TextEffect key={count} per="char" preset="fade-in-blur">Soft focus</TextEffect>
    </button>
  );
}
