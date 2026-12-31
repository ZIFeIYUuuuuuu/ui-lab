"use client";
import React from "react";
import { useFocusWithin } from "react-aria/useFocusWithin";
function Example() {
  let [events, setEvents] = React.useState([]);
  let [isFocusWithin, setFocusWithin] = React.useState(false);
  let { focusWithinProps } = useFocusWithin({
    onFocusWithin: (e) => setEvents(
      (events2) => [...events2, "focus within"]
    ),
    onBlurWithin: (e) => setEvents(
      (events2) => [...events2, "blur within"]
    ),
    onFocusWithinChange: (isFocusWithin2) => setFocusWithin(isFocusWithin2)
  });
  return <>
      <div
    {...focusWithinProps}
    style={{
      display: "inline-block",
      border: "1px solid gray",
      padding: 10,
      background: isFocusWithin ? "goldenrod" : "",
      color: isFocusWithin ? "black" : ""
    }}
  >
        <label style={{ display: "block" }}>
          First Name: <input />
        </label>
        <label style={{ display: "block" }}>
          Last Name: <input />
        </label>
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
