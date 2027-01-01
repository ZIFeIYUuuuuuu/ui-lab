import React from "react";
"use client";
import {
  DateRangePicker as AriaDateRangePicker,
  Group
} from "react-aria-components/DateRangePicker";
import { DateInput, DateSegment } from "./DateField";
import { Description, FieldButton } from "./Form";
import { Popover } from "./Popover";
import { Label, FieldError } from "./Form";
import { RangeCalendar } from "./RangeCalendar";
import { ChevronDown } from "lucide-react";
import "./DateRangePicker.css";
export function DateRangePicker({
  label,
  description,
  errorMessage,
  ...props
}) {
  return <AriaDateRangePicker {...props}>
      <Label>{label}</Label>
      <Group className="react-aria-Group inset">
        <div className="date-fields">
          <DateInput slot="start">{(segment) => <DateSegment segment={segment} />}</DateInput>
          <span aria-hidden="true">–</span>
          <DateInput slot="end">{(segment) => <DateSegment segment={segment} />}</DateInput>
        </div>
        <FieldButton>
          <ChevronDown />
        </FieldButton>
      </Group>
      {description && <Description>{description}</Description>}
      <FieldError>{errorMessage}</FieldError>
      <Popover hideArrow>
        <RangeCalendar />
      </Popover>
    </AriaDateRangePicker>;
}
