import React from "react";
"use client";
import { today, getLocalTimeZone } from "@internationalized/date";
import { RangeCalendar } from "../../_shared/react-aria-starter/RangeCalendar.jsx";
import { useState } from "react";
function Example(props) {
  let now = today(getLocalTimeZone());
  let [range, setRange] = useState({
    start: now.add({ days: 6 }),
    end: now.add({ days: 14 })
  });
  let disabledRanges = [
    [now, now.add({ days: 5 })],
    [now.add({ days: 15 }), now.add({ days: 17 })],
    [now.add({ days: 23 }), now.add({ days: 24 })]
  ];
  let isInvalid = range.end.compare(range.start) > 7;
  return <RangeCalendar
    {...props}
    aria-label="Trip dates"
    value={range}
    onChange={setRange}
    minValue={today(getLocalTimeZone())}
    isDateUnavailable={(date, anchorDate) => anchorDate && Math.abs(date.compare(anchorDate)) > 7 || disabledRanges.some(
      (interval) => date.compare(interval[0]) >= 0 && date.compare(interval[1]) <= 0
    )}
    isInvalid={isInvalid}
    errorMessage={isInvalid ? "Maximum stay duration is 1 week" : void 0}
  />;
}

export default Example;
