import React from "react";
import { TextMorph } from "./text-morph.tsx";

export default function Index() {
  const [active, toggle] = React.useReducer(value => !value, false);
  return (
    <button className="text-5xl font-semibold tracking-tight" onClick={toggle}>
      <TextMorph>{active ? 'Silent' : 'Listen'}</TextMorph>
    </button>
  );
}
