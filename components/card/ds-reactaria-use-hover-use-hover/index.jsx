"use client";
import React from "react";
import { useHover } from "react-aria/useHover";
function Example() {
  let [events, setEvents] = React.useState([]);
  let { hoverProps, isHovered } = useHover({
    onHoverStart: (e) => setEvents(
      (events2) => [...events2, `hover start with ${e.pointerType}`]
    ),
    onHoverEnd: (e) => setEvents(
      (events2) => [...events2, `hover end with ${e.pointerType}`]
    )
  });
  return <>
      <div
    {...hoverProps}
    style={{
      background: isHovered ? "darkgreen" : "green",
      color: "white",
      display: "inline-block",
      padding: "8px 12px",
      borderRadius: 8,
      cursor: "pointer"
    }}
    role="button"
    tabIndex={0}
  >
        Hover me!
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
