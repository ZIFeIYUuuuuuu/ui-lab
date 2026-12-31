import React from "react";
"use client";
import { parseZonedDateTime } from "@internationalized/date";
import { DatePicker } from "../../_shared/react-aria-starter/DatePicker.jsx";
export default function Example(){return (<DatePicker
  {...{ label: "Date" }}
  defaultValue={parseZonedDateTime("2025-02-03T08:45:00[America/Los_Angeles]")}
/>);}
