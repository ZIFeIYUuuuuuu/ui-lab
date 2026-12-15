import React from "react";
import { SlidingNumber } from "./sliding-number.tsx";

export default function Index() {
  const [count, setCount] = React.useState(99);
  return (
    <div className="flex items-center gap-7 text-2xl">
      <button aria-label="减少" onClick={() => setCount(n => n - 1)}>−</button>
      <div className="text-6xl font-medium tabular-nums"><SlidingNumber value={count} /></div>
      <button aria-label="增加" onClick={() => setCount(n => n + 1)}>+</button>
    </div>
  );
}
