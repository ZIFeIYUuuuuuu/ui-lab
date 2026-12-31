"use client";
import React from "react";
import { useCollator } from "react-aria/useCollator";
function Example() {
  let [first, setFirst] = React.useState("");
  let [second, setSecond] = React.useState("");
  let collator = useCollator();
  let result = collator.compare(first, second);
  return <>
      <div>
        <label htmlFor="first-string">First string</label>
        <input
    id="first-string"
    value={first}
    onChange={(e) => setFirst(e.target.value)}
  />
        <label htmlFor="second-string">Second string</label>
        <input
    id="second-string"
    value={second}
    onChange={(e) => setSecond(e.target.value)}
  />
      </div>
      <p>
        {result === 0 ? "The strings are the same" : result < 0 ? "First comes before second" : "Second comes before first"}
      </p>
    </>;
}

export default Example;
