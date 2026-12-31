import * as React from "react";
import { Calendar } from "@fluentui/react-calendar-compat";
import { Dropdown, Option } from "@fluentui/react-combobox";
import { Field } from "@fluentui/react-field";
import { makeStyles } from "@griffel/react";
const useStyles = makeStyles({
  wrapper: { minHeight: "360px" },
  dropdown: { width: "230px" }
});
const dayOptions = ["1", "2", "3", "4", "5", "6"];
export const CalendarMultidayDayView = () => {
  const styles = useStyles();
  const [selectedDateRange, setSelectedDateRange] = React.useState();
  const [selectedDate, setSelectedDate] = React.useState(() => new Date());
  const [daysToSelectInDayView, setDaysToSelectInDayView] = React.useState(4);
  const onSelectDate = React.useCallback((date, selectedDateRangeArray) => {
    setSelectedDate(date);
    setSelectedDateRange(selectedDateRangeArray);
  }, []);
  const onOptionSelect = React.useCallback((_, data) => {
    setDaysToSelectInDayView(Number(data.optionText));
  }, []);
  let dateRangeString = "Not set";
  if (selectedDateRange) {
    const rangeStart = selectedDateRange[0];
    const rangeEnd = selectedDateRange[selectedDateRange.length - 1];
    dateRangeString = rangeStart.toDateString() + "-" + rangeEnd.toDateString();
  }
  return <div className={styles.wrapper}>
      <p>
        This calendar uses <code>dateRangeType = Day</code> and <code>daysToSelectInView = 4</code>.
      </p>
      <div>Selected date: {selectedDate?.toDateString() || "Not set"}</div>
      <div>Selected range: {dateRangeString}</div>
      <Calendar
    highlightSelectedMonth
    showGoToToday
    onSelectDate={onSelectDate}
    value={selectedDate}
    calendarDayProps={{ daysToSelectInDayView }}
  />
      <Field label="Choose days to select">
        <Dropdown className={styles.dropdown} onOptionSelect={onOptionSelect}>
          {dayOptions.map((option) => <Option key={option} text={option} value={option}>
              {option}
            </Option>)}
        </Dropdown>
      </Field>
      <h3>Selection with negative date range</h3>
      <Calendar
    highlightSelectedMonth
    showGoToToday
    onSelectDate={onSelectDate}
    value={selectedDate}
    calendarDayProps={{ daysToSelectInDayView: -daysToSelectInDayView }}
  />
    </div>;
};

export default CalendarMultidayDayView;
