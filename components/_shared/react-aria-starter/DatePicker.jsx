import React from "react";
"use client";
import {
  DatePicker as AriaDatePicker,
  Group
} from "react-aria-components/DatePicker";
import { DateInput, DateSegment } from "./DateField";
import { Label, FieldError, Description } from "./Form";
import { FieldButton } from "./Form";
import { Calendar } from "./Calendar";
import { Popover } from "./Popover";
import { ChevronDown } from "lucide-react";
import "./DatePicker.css";
export function DatePicker({
  label,
  description,
  errorMessage,
  ...props
}) {
  return <AriaDatePicker {...props}>
      <Label>{label}</Label>
      <Group>
        <DateInput>{(segment) => <DateSegment segment={segment} />}</DateInput>
        <FieldButton>
          <ChevronDown />
        </FieldButton>
      </Group>
      {description && <Description>{description}</Description>}
      <FieldError>{errorMessage}</FieldError>
      <Popover hideArrow>
        <Calendar />
      </Popover>
    </AriaDatePicker>;
}
