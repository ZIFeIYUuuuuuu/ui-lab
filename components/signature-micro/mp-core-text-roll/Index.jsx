import React from "react";
import { TextRoll } from "./text-roll.tsx";

export default function Index() {
  const [count, setCount] = React.useState(0);
  return (
    <button className="text-5xl font-semibold tracking-tight" onClick={() => setCount(n => n + 1)}>
      <TextRoll key={count}>Replay</TextRoll>
    </button>
  );
}
