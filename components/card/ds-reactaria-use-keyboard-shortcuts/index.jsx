"use client";
import React from "react";
import { useKeyboard } from "react-aria/useKeyboard";
function Example() {
  let [events, setEvents] = React.useState([]);
  let add = (message) => setEvents((events2) => [message, ...events2]);
  let { keyboardProps: parentProps } = useKeyboard({
    onKeyDown: () => add("parent onKeyDown")
  });
  let { keyboardProps: childProps } = useKeyboard({
    shortcuts: {
      "Mod+s": () => add("child shortcut: Mod+s (prevents save dialog)"),
      "ArrowLeft": () => add("child shortcut: ArrowLeft (prevents default, stops propagation)"),
      "ArrowRight": () => {
        add("child shortcut: ArrowRight (allows default, continues propagation)");
        return false;
      }
    },
    onKeyDown: () => add("child onKeyDown")
  });
  return <>
      <p>
        Focus the text field and press <kbd>Mod</kbd>+<kbd>S</kbd>, <kbd>←</kbd>,
        or <kbd>→</kbd>. <kbd>←</kbd> prevents the cursor from moving. <kbd>→</kbd> moves the
        cursor and propagates to the parent. Press any other key to see unmatched events propagate.
      </p>
      <div
    {...parentProps}
    style={{
      border: "1px solid gray",
      padding: 16
    }}
  >
        <label htmlFor="shortcuts-example" style={{ display: "block", marginBottom: 8 }}>
          Text field
        </label>
        <input
    {...childProps}
    id="shortcuts-example"
    defaultValue="Move the cursor with arrow keys"
    style={{ width: "100%" }}
  />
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
