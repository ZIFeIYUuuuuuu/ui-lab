"use client";
import React from "react";
import { useContextMenu } from "react-aria/useContextMenu";
function Example() {
  let [events, setEvents] = React.useState([]);
  let { contextMenuProps } = useContextMenu({
    onContextMenu: (e) => setEvents(
      (events2) => [`context menu at (${e.x}, ${e.y})`, ...events2]
    )
  });
  return <>
      <div
    {...contextMenuProps}
    tabIndex={0}
    style={{
      width: 250,
      height: 100,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      border: "2px dashed gray",
      borderRadius: 10
    }}
  >
        Right click here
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
