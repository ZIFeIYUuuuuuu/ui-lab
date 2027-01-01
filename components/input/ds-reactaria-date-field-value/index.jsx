import React from "react";
"use client";
import { parseDate, getLocalTimeZone } from "@internationalized/date";
import { useDateFormatter } from "react-aria/useDateFormatter";
import { DateField } from "../../_shared/react-aria-starter/DateField.jsx";
import { useState } from "react";
function Example() {
  let [date, setDate] = useState(parseDate("2020-02-03"));
  let formatter = useDateFormatter({ dateStyle: "full" });
  return <>
      <DateField
    value={date}
    onChange={setDate}
  />

      <p>Selected date: {date ? formatter.format(date.toDate(getLocalTimeZone())) : "--"}</p>
    </>;
}

export default Example;
