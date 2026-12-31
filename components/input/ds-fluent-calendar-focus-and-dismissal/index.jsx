import * as React from "react";
import { Button } from "@fluentui/react-button";
import { Popover, PopoverSurface, PopoverTrigger } from "@fluentui/react-popover";
import { CalendarRegular } from "@fluentui/react-icons/svg/calendar";
import { Calendar } from "@fluentui/react-calendar-preview";
export const CalendarFocusAndDismissal = () => {
  const [open, setOpen] = React.useState(false);
  const [value, setValue] = React.useState(null);
  const dayRef = React.useRef(null);
  React.useEffect(() => {
    if (open) {
      dayRef.current?.focus();
    }
  }, [open]);
  return <Popover open={open} onOpenChange={(_event, data) => setOpen(data.open)} trapFocus>
      <PopoverTrigger disableButtonEnhancement>
        <Button icon={<CalendarRegular />}>{value?.toDateString() ?? "Select date"}</Button>
      </PopoverTrigger>
      <PopoverSurface aria-label="Choose a date">
        <Calendar
    value={value}
    layout="overlay"
    dayPicker={{ ref: dayRef, closeButton: { title: "Close calendar" } }}
    onSelectDate={(_event, data) => {
      setValue(data.date);
      setOpen(false);
    }}
    onDismiss={() => setOpen(false)}
  />
      </PopoverSurface>
    </Popover>;
};

export default CalendarFocusAndDismissal;
