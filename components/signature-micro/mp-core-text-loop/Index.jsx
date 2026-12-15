import React from "react";
import { TextLoop } from "./text-loop.tsx";

export default function Index() {
  const [active, toggle] = React.useReducer(value => !value, false);
  return (
    <button className="text-5xl font-semibold tracking-tight" onClick={toggle}>
      <TextLoop trigger={!active} interval={1.5}><span>Morning</span><span>Afternoon</span><span>Evening</span></TextLoop>
    </button>
  );
}
