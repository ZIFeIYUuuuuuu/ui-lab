"use client";
import React from "react";
import { usePress } from "react-aria/usePress";
function Example() {
  let [events, setEvents] = React.useState([]);
  let { pressProps, isPressed } = usePress({
    onPressStart: (e) => setEvents(
      (events2) => [...events2, `press start with ${e.pointerType}`]
    ),
    onPressEnd: (e) => setEvents(
      (events2) => [...events2, `press end with ${e.pointerType}`]
    ),
    onPress: (e) => setEvents(
      (events2) => [...events2, `press with ${e.pointerType}`]
    )
  });
  return <>
      <div
    {...pressProps}
    style={{
      background: isPressed ? "darkgreen" : "green",
      color: "white",
      display: "inline-block",
      padding: "8px 12px",
      borderRadius: 8,
      cursor: "pointer"
    }}
    role="button"
    tabIndex={0}
  >
        Press me!
      </div>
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
