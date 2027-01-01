import React from "react";
"use client";
import { parseZonedDateTime } from "@internationalized/date";
import { DateRangePicker } from "../../_shared/react-aria-starter/DateRangePicker.jsx";
export default function Example(){return (<DateRangePicker
  {...{ label: "Date" }}
  defaultValue={{
    start: parseZonedDateTime("2025-02-03T08:45:00[America/Los_Angeles]"),
    end: parseZonedDateTime("2025-02-14T08:45:00[America/Los_Angeles]")
  }}
/>);}
