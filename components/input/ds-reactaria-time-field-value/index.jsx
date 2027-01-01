import React from "react";
"use client";
import { Time } from "@internationalized/date";
import { TimeField } from "../../_shared/react-aria-starter/TimeField.jsx";
import { useState } from "react";
function Example() {
  let [time, setTime] = useState(new Time(11, 45));
  return <>
      <TimeField
    value={time}
    onChange={setTime}
  />

      <p>Selected time: {time ? time.toString() : "--"}</p>
    </>;
}

export default Example;
