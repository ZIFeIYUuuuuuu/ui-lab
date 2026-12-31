import React from "react";
"use client";
import {
  CalendarCell as AriaCalendarCell,
  RangeCalendar as AriaRangeCalendar,
  CalendarHeading,
  Text
} from "react-aria-components/RangeCalendar";
import { composeRenderProps } from "react-aria-components/composeRenderProps";
import { Button } from "./Button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { CalendarGrid } from "./Calendar";
import "./RangeCalendar.css";
export function RangeCalendar({
  errorMessage,
  ...props
}) {
  let months = props.visibleDuration?.months || 1;
  return <AriaRangeCalendar {...props}>
      <div className="months">
        {Array.from({ length: months }, (_, i) => <div key={i} className="month">
            <header>
              {i === 0 && <Button slot="previous" variant="quiet">
                  <ChevronLeft />
                </Button>}
              <CalendarHeading offset={{ months: i }} />
              {i === months - 1 && <Button slot="next" variant="quiet">
                  <ChevronRight />
                </Button>}
            </header>
            <CalendarGrid offset={{ months: i }}>{(date) => <CalendarCell date={date} />}</CalendarGrid>
          </div>)}
      </div>
      {errorMessage && <Text slot="errorMessage">{errorMessage}</Text>}
    </AriaRangeCalendar>;
}
export { CalendarGrid };
export function CalendarCell(props) {
  return <AriaCalendarCell {...props}>
      {composeRenderProps(
    props.children,
    (children, { defaultChildren, isHovered, isPressed, isSelectionStart, isSelectionEnd, isDisabled }) => <span
      className="button-base"
      data-variant="quiet"
      data-hovered={isHovered || void 0}
      data-pressed={isPressed || void 0}
      data-selected={isSelectionStart || isSelectionEnd || void 0}
      data-disabled={isDisabled || void 0}
    >
            {children || defaultChildren}
          </span>
  )}
    </AriaCalendarCell>;
}
