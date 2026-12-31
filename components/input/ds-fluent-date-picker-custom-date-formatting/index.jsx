import * as React from "react";
import { Button } from "@fluentui/react-button";
import { Field } from "@fluentui/react-field";
import { makeStyles } from "@griffel/react";
import { DatePicker } from "@fluentui/react-datepicker-compat";
const useStyles = makeStyles({
  root: {
    display: "flex",
    flexDirection: "column",
    rowGap: "15px"
  },
  control: {
    maxWidth: "300px"
  },
  clearButton: {
    marginBottom: "5px"
  }
});
const onFormatDate = (date) => {
  return !date ? "" : date.getDate() + "/" + (date.getMonth() + 1) + "/" + date.getFullYear() % 100;
};
export const CustomDateFormatting = () => {
  const styles = useStyles();
  const [value, setValue] = React.useState(null);
  const datePickerRef = React.useRef(null);
  const onClick = React.useCallback(() => {
    setValue(null);
    datePickerRef.current?.focus();
  }, []);
  const onParseDateFromString = React.useCallback(
    (newValue) => {
      const previousValue = value || /* @__PURE__ */ new Date();
      const newValueParts = (newValue || "").trim().split("/");
      const day = newValueParts.length > 0 ? Math.max(1, Math.min(31, parseInt(newValueParts[0], 10))) : previousValue.getDate();
      const month = newValueParts.length > 1 ? Math.max(1, Math.min(12, parseInt(newValueParts[1], 10))) - 1 : previousValue.getMonth();
      let year = newValueParts.length > 2 ? parseInt(newValueParts[2], 10) : previousValue.getFullYear();
      if (year < 100) {
        year += previousValue.getFullYear() - previousValue.getFullYear() % 100;
      }
      return new Date(year, month, day);
    },
    [value]
  );
  return <div className={styles.root}>
      <Field label="Select a date. Input format is day slash month slash year.">
        <DatePicker
    ref={datePickerRef}
    allowTextInput
    value={value}
    onSelectDate={setValue}
    formatDate={onFormatDate}
    parseDateFromString={onParseDateFromString}
    placeholder="Select a date..."
    className={styles.control}
  />
      </Field>
      <div>
        <Button onClick={onClick} className={styles.clearButton}>
          Clear
        </Button>
        <div>Selected date: {(value || "").toString()}</div>
      </div>
    </div>;
};

export default CustomDateFormatting;
