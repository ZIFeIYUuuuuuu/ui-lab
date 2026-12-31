import React from "react";
"use client";
import { I18nProvider } from "react-aria-components/I18nProvider";
import { parseDate } from "@internationalized/date";
import { Calendar } from "../../_shared/react-aria-starter/Calendar.jsx";
export default function Example(){return (<I18nProvider {...{ locale: "hi-IN-u-ca-indian" }}>
  <Calendar defaultValue={parseDate("2025-02-03")} />
</I18nProvider>);}
