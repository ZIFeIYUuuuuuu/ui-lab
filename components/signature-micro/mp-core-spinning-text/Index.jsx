import React from "react";
import { SpinningText } from "./spinning-text.tsx";

export default function Index() {
  const [active, toggle] = React.useReducer(value => !value, false);
  return (
    <button aria-label="反转方向" onClick={toggle} className="grid size-56 place-items-center rounded-full bg-amber-300 font-bold">
      <SpinningText key={String(active)} reverse={active} radius={8.5}>MOTION PRIMITIVES • MOTION PRIMITIVES • </SpinningText>
    </button>
  );
}
