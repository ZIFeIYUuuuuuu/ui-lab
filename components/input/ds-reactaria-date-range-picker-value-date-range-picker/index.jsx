import React from "react";
"use client";
import { parseDate, getLocalTimeZone } from "@internationalized/date";
import { useDateFormatter } from "react-aria/useDateFormatter";
import { DateRangePicker } from "../../_shared/react-aria-starter/DateRangePicker.jsx";
import { useState } from "react";
function Example() {
  let [range, setRange] = useState({
    start: parseDate("2025-02-03"),
    end: parseDate("2025-02-12")
  });
  let formatter = useDateFormatter({ dateStyle: "long" });
  return <>
      <DateRangePicker
    value={range}
    onChange={setRange}
  />

      <p>Selected range: {range ? formatter.formatRange(
    range.start.toDate(getLocalTimeZone()),
    range.end.toDate(getLocalTimeZone())
  ) : "--"}</p>
    </>;
}

export default Example;
