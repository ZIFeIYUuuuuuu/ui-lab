import * as React from "react";
import { Field } from "@fluentui/react-field";
import { makeStyles } from "@griffel/react";
import { DatePicker } from "@fluentui/react-datepicker-compat";
import { TimePicker, formatDateToTimeString } from "@fluentui/react-timepicker-compat";
const useStyles = makeStyles({
  root: {
    display: "grid",
    columnGap: "20px",
    gridTemplateColumns: "repeat(2, 1fr)",
    maxWidth: "600px",
    marginBottom: "10px"
  }
});
export const TimePickerWithDatePicker = () => {
  const styles = useStyles();
  const [selectedDate, setSelectedDate] = React.useState(null);
  const [selectedTime, setSelectedTime] = React.useState(null);
  const [timePickerValue, setTimePickerValue] = React.useState(
    selectedTime ? formatDateToTimeString(selectedTime) : ""
  );
  const onSelectDate = (date) => {
    setSelectedDate(date);
    if (date && selectedTime) {
      setSelectedTime(
        new Date(
          date.getFullYear(),
          date.getMonth(),
          date.getDate(),
          selectedTime.getHours(),
          selectedTime.getMinutes()
        )
      );
    }
  };
  const onTimeChange = (_ev, data) => {
    setSelectedTime(data.selectedTime);
    setTimePickerValue(data.selectedTimeText ?? "");
  };
  const onTimePickerInput = (ev) => {
    setTimePickerValue(ev.target.value);
  };
  return <div>
      <div className={styles.root}>
        <Field label="Select a date">
          <DatePicker placeholder="Select a date..." value={selectedDate} onSelectDate={onSelectDate} />
        </Field>
        <Field label="Select a time">
          <TimePicker
    placeholder="Select a time..."
    freeform
    dateAnchor={selectedDate ?? void 0}
    selectedTime={selectedTime}
    onTimeChange={onTimeChange}
    value={timePickerValue}
    onInput={onTimePickerInput}
  />
        </Field>
      </div>

      {selectedDate && <div>Selected date time: {selectedTime ? selectedTime.toString() : selectedDate.toString()}</div>}
    </div>;
};

export default TimePickerWithDatePicker;
