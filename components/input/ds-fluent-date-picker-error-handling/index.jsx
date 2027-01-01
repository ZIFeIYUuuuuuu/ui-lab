import * as React from "react";
import { addMonths, addYears } from "@fluentui/react-calendar-compat";
import { DatePicker, defaultDatePickerErrorStrings } from "@fluentui/react-datepicker-compat";
import { Field } from "@fluentui/react-field";
import { makeStyles } from "@griffel/react";
const useStyles = makeStyles({
  control: {
    maxWidth: "300px"
  }
});
const today = /* @__PURE__ */ new Date();
const minDate = addMonths(today, -1);
const maxDate = addYears(today, 1);
const onFormatDate = (date) => {
  return !date ? "" : `${date.getMonth() + 1}/${date.getDate()}/${date.getFullYear()}`;
};
export const ErrorHandling = () => {
  const styles = useStyles();
  const [error, setError] = React.useState(void 0);
  return <Field
    required
    label={`Select a date out of bounds (minDate: ${minDate.toDateString()}, maxDate: ${maxDate.toDateString()}), type an invalid input, or leave the input empty and close the DatePicker.`}
    validationMessage={error && defaultDatePickerErrorStrings[error]}
  >
      <DatePicker
    minDate={minDate}
    maxDate={maxDate}
    formatDate={onFormatDate}
    placeholder="Select a date..."
    allowTextInput
    onValidationResult={(data) => setError(data.error)}
    className={styles.control}
  />
    </Field>;
};

export default ErrorHandling;
