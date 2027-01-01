"use client";
import React from "react";
import { mergeProps } from "react-aria/mergeProps";
import { useLongPress } from "react-aria/useLongPress";
import { usePress } from "react-aria/usePress";
function Example() {
  let [events, setEvents] = React.useState([]);
  let [mode, setMode] = React.useState("Activate");
  let { longPressProps } = useLongPress({
    accessibilityDescription: "Long press to activate hyper speed",
    onLongPressStart: (e) => setEvents(
      (events2) => [`long press start with ${e.pointerType}`, ...events2]
    ),
    onLongPressEnd: (e) => setEvents(
      (events2) => [`long press end with ${e.pointerType}`, ...events2]
    ),
    onLongPress: (e) => {
      setMode("Hyper speed");
      setEvents(
        (events2) => [`long press with ${e.pointerType}`, ...events2]
      );
    }
  });
  let { pressProps } = usePress({
    onPress: (e) => {
      setMode("Normal speed");
      setEvents(
        (events2) => [`press with ${e.pointerType}`, ...events2]
      );
    }
  });
  return <>
      <button {...mergeProps(pressProps, longPressProps)}>{mode}</button>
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
