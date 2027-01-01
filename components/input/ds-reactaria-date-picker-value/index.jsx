import React from "react";
"use client";
import { parseDate, getLocalTimeZone } from "@internationalized/date";
import { useDateFormatter } from "react-aria/useDateFormatter";
import { DatePicker } from "../../_shared/react-aria-starter/DatePicker.jsx";
import { useState } from "react";
function Example() {
  let [date, setDate] = useState(parseDate("2020-02-03"));
  let formatter = useDateFormatter({ dateStyle: "full" });
  return <>
      <DatePicker
    value={date}
    onChange={setDate}
  />

      <p>Selected date: {date ? formatter.format(date.toDate(getLocalTimeZone())) : "--"}</p>
    </>;
}

export default Example;
