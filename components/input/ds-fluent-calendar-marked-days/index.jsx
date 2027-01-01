import * as React from "react";
import { Calendar, addDays } from "@fluentui/react-calendar-compat";
const calendarDayProps = {
  getMarkedDays: (startingDate, _) => [addDays(startingDate, 3), addDays(startingDate, 4)]
};
export const CalendarMarkedDays = () => {
  const [selectedDate, setSelectedDate] = React.useState(/* @__PURE__ */ new Date());
  return <>
      <div>Selected date: {selectedDate?.toDateString() || "Not set"}</div>
      <Calendar
    showGoToToday
    onSelectDate={setSelectedDate}
    value={selectedDate}
    calendarDayProps={calendarDayProps}
  />
    </>;
};

export default CalendarMarkedDays;
