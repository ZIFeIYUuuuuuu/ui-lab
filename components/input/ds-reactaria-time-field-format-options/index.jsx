import React from "react";
"use client";
import { parseZonedDateTime } from "@internationalized/date";
import { TimeField } from "../../_shared/react-aria-starter/TimeField.jsx";
export default function Example(){return (<TimeField
  {...{ label: "Time" }}
  defaultValue={parseZonedDateTime("2025-02-03T17:45:00[America/Los_Angeles]")}
/>);}
