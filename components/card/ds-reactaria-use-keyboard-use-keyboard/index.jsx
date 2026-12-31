"use client";
import React from "react";
import { useKeyboard } from "react-aria/useKeyboard";
function Example() {
  let [events, setEvents] = React.useState([]);
  let { keyboardProps } = useKeyboard({
    onKeyDown: (e) => setEvents(
      (events2) => [`key down: ${e.key}`, ...events2]
    ),
    onKeyUp: (e) => setEvents(
      (events2) => [`key up: ${e.key}`, ...events2]
    )
  });
  return <>
      <label htmlFor="example">Example</label>
      <input
    {...keyboardProps}
    id="example"
  />
      <ul
    style={{
      maxHeight: "200px",
      overflow: "auto"
    }}
  >
        {events.map((e, i) => <li key={i}>{e}</li>)}
      </ul>
    </>;
}

export default Example;
