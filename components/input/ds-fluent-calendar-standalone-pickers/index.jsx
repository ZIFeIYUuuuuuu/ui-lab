import * as React from "react";
import { makeStyles } from "@griffel/react";
import { Text } from "@fluentui/react-text";
import { tokens } from "@fluentui/react-theme";
import { useAnimationFrame } from "@fluentui/react-utilities";
import {
  addYears,
  CalendarDay,
  CalendarMonth,
  CalendarProvider,
  CalendarYear,
  calendarContextDefaultValue
} from "@fluentui/react-calendar-preview";
const useStyles = makeStyles({
  pickers: { display: "flex", flexWrap: "wrap", gap: tokens.spacingHorizontalXL }
});
export const CalendarStandalonePickers = () => {
  const styles = useStyles();
  const [requestAnimationFrame] = useAnimationFrame();
  const [today] = React.useState(() => /* @__PURE__ */ new Date());
  const [value, setValue] = React.useState(null);
  const [displayedDate, setDisplayedDate] = React.useState(today);
  const dayPickerRef = React.useRef(null);
  const focusDayOnUpdate = React.useRef(false);
  const onSelectDate = (_event, data) => setValue(data.date);
  React.useEffect(() => {
    if (focusDayOnUpdate.current) {
      requestAnimationFrame(() => dayPickerRef.current?.focus());
      focusDayOnUpdate.current = false;
    }
  });
  return <CalendarProvider
    value={{
      ...calendarContextDefaultValue,
      value,
      setValue: onSelectDate,
      today,
      firstDayOfWeek: "monday",
      highlightCurrent: true,
      highlightSelected: true,
      minDate: new Date(today.getFullYear() - 2, 0, 1),
      maxDate: new Date(today.getFullYear() + 2, 11, 31)
    }}
  >
      <div>Selected date: {value?.toDateString() ?? "Not set"}</div>
      <div className={styles.pickers}>
        <section aria-label="Standalone day picker">
          <Text as="h3" weight="semibold">
            Day
          </Text>
          <CalendarDay
    ref={dayPickerRef}
    navigatedDate={displayedDate}
    onNavigateDate={(_event, data) => {
      focusDayOnUpdate.current = data.focusOnNavigatedDay;
      setDisplayedDate(data.date);
    }}
  />
        </section>
        <section aria-label="Standalone month picker">
          <Text as="h3" weight="semibold">
            Month
          </Text>
          <CalendarMonth
    navigatedDate={displayedDate}
    onNavigateDate={(_event, data) => setDisplayedDate(data.date)}
    onSelectDate={onSelectDate}
  />
        </section>
        <section aria-label="Standalone year picker">
          <Text as="h3" weight="semibold">
            Year
          </Text>
          <CalendarYear
    navigatedYear={displayedDate.getFullYear()}
    onSelectYear={(_event, data) => {
      const date = addYears(displayedDate, data.year - displayedDate.getFullYear());
      setValue(date);
      setDisplayedDate(date);
    }}
  />
        </section>
      </div>
    </CalendarProvider>;
};

export default CalendarStandalonePickers;
