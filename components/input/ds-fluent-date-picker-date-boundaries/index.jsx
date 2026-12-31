import React from "react";
import { addMonths, addYears } from "@fluentui/react-calendar-compat";
import { DatePicker } from "@fluentui/react-datepicker-compat";
import { Field } from "@fluentui/react-field";
import { makeStyles } from "@griffel/react";
const useStyles = makeStyles({
  inputControl: {
    maxWidth: "300px"
  }
});
const today = /* @__PURE__ */ new Date();
const minDate = addMonths(today, -1);
const maxDate = addYears(today, 1);
const onFormatDate = (date) => {
  return !date ? "" : `${date.getMonth() + 1}/${date.getDate()}/${date.getFullYear()}`;
};
export const DateBoundaries = () => {
  const styles = useStyles();
  return <Field label={`The date boundaries for this example are ${minDate.toDateString()} to ${maxDate.toDateString()}.`}>
      <DatePicker
    minDate={minDate}
    maxDate={maxDate}
    placeholder="Select a date..."
    formatDate={onFormatDate}
    allowTextInput
    className={styles.inputControl}
  />
    </Field>;
};

export default DateBoundaries;
