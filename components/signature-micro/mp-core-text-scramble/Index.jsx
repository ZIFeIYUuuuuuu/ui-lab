import React from "react";
import { TextScramble } from "./text-scramble.tsx";

export default function Index() {
  const [count, setCount] = React.useState(0);
  return (
    <button className="text-5xl font-semibold tracking-tight" onClick={() => setCount(n => n + 1)}>
      <TextScramble key={count} className="font-mono">DECODE</TextScramble>
    </button>
  );
}
