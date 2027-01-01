import React from "react";
"use client";
import { RangeCalendar, CalendarMonthPicker, CalendarYearPicker } from "react-aria-components/RangeCalendar";
import { CalendarGrid, CalendarCell } from "../../_shared/react-aria-starter/RangeCalendar.jsx";
import { Button } from "../../_shared/react-aria-starter/Button.jsx";
import { Select, SelectItem } from "../../_shared/react-aria-starter/Select.jsx";
import { ChevronLeft, ChevronRight } from "lucide-react";
export default function Example(){return (<RangeCalendar>
  <div className="months">
    <div className="month">
      <header style={{ display: "flex", gap: 4 }}>
        <Button slot="previous" variant="quiet">
          <ChevronLeft />
        </Button>

        <CalendarMonthPicker>
          {(props) => <Select {...props}>
              {(item) => <SelectItem>{item.formatted}</SelectItem>}
            </Select>}
        </CalendarMonthPicker>
        <CalendarYearPicker>
          {(props) => <Select {...props}>
              {(item) => <SelectItem>{item.formatted}</SelectItem>}
            </Select>}
        </CalendarYearPicker>

        <Button slot="next" variant="quiet">
          <ChevronRight />
        </Button>
      </header>
      <CalendarGrid>
        {(date) => <CalendarCell date={date} />}
      </CalendarGrid>
    </div>
  </div>
</RangeCalendar>);}
