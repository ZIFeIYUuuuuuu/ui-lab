import React from "react";
"use client";
import { RangeCalendar } from "../../_shared/react-aria-starter/RangeCalendar.jsx";
function Example(props) {
  return <RangeCalendar
    {...props}
    aria-label="Trip dates"
    {...{ visibleDuration: { months: 2 } }}
  />;
}

export default Example;
