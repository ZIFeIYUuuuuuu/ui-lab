import React from "react";
"use client";
import { parseZonedDateTime } from "@internationalized/date";
import { DateField } from "../../_shared/react-aria-starter/DateField.jsx";
export default function Example(){return (<DateField
  {...{ label: "Date" }}
  defaultValue={parseZonedDateTime("2025-02-03T08:45:00[America/Los_Angeles]")}
/>);}
