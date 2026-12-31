import React from "react";
import { DatePicker } from "@fluentui/react-datepicker-compat";
import { Field } from "@fluentui/react-field";
import { makeStyles } from "@griffel/react";
const useStyles = makeStyles({
  control: {
    maxWidth: "300px"
  }
});
export const WeekNumbers = () => {
  const styles = useStyles();
  return <Field label="Start date">
      <DatePicker
    showWeekNumbers={true}
    firstWeekOfYear={1}
    showMonthPickerAsOverlay={true}
    placeholder="Select a date..."
    className={styles.control}
  />
    </Field>;
};

export default WeekNumbers;
