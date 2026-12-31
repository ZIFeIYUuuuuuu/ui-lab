import React from "react";
"use client";
import { Calendar, CalendarMonthPicker, CalendarYearPicker } from "react-aria-components/Calendar";
import { CalendarGrid, CalendarCell } from "../../_shared/react-aria-starter/Calendar.jsx";
import { Button } from "../../_shared/react-aria-starter/Button.jsx";
import { Select, SelectItem } from "../../_shared/react-aria-starter/Select.jsx";
import { ChevronLeft, ChevronRight } from "lucide-react";
export default function Example(){return (<Calendar>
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
</Calendar>);}
