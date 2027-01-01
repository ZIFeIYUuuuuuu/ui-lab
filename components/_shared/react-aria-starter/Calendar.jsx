import React from "react";
"use client";
import {
  Calendar as AriaCalendar,
  CalendarCell as AriaCalendarCell,
  CalendarGrid as AriaCalendarGrid,
  CalendarHeading
} from "react-aria-components/Calendar";
import { Text } from "./Content";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "./Button";
import "./Calendar.css";
export function Calendar({ errorMessage, ...props }) {
  let months = props.visibleDuration?.months || 1;
  return <AriaCalendar {...props}>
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
    </AriaCalendar>;
}
export function CalendarCell(props) {
  return <AriaCalendarCell
    {...props}
    className="react-aria-CalendarCell button-base"
    data-variant="quiet"
  />;
}
export function CalendarGrid(props) {
  return <AriaCalendarGrid {...props} />;
}
