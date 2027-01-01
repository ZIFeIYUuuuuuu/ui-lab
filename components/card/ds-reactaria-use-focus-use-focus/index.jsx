"use client";
import React from "react";
import { useFocus } from "react-aria/useFocus";
function Example() {
  let [events, setEvents] = React.useState([]);
  let { focusProps } = useFocus({
    onFocus: (e) => setEvents(
      (events2) => [...events2, "focus"]
    ),
    onBlur: (e) => setEvents(
      (events2) => [...events2, "blur"]
    ),
    onFocusChange: (isFocused) => setEvents(
      (events2) => [...events2, `focus change: ${isFocused}`]
    )
  });
  return <>
      <label htmlFor="example">Example</label>
      <input
    {...focusProps}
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
