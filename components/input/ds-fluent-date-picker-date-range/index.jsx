import * as React from "react";
import { Field } from "@fluentui/react-field";
import { Label } from "@fluentui/react-label";
import { makeStyles } from "@griffel/react";
import { Select } from "@fluentui/react-select";
import { DateRangeType } from "@fluentui/react-calendar-compat";
import { DatePicker } from "@fluentui/react-datepicker-compat";
const useStyles = makeStyles({
  container: {
    display: "flex",
    flexDirection: "column",
    rowGap: "20px"
  },
  control: {
    maxWidth: "300px"
  }
});
const dateRangeOptions = {
  Day: DateRangeType.Day,
  "Work Week": DateRangeType.WorkWeek,
  Week: DateRangeType.Week,
  Month: DateRangeType.Month
};
export const DateRange = () => {
  const styles = useStyles();
  const [dateRangeType, setDateRangeType] = React.useState("Week");
  return <div className={styles.container}>
      <Field label="Select a date">
        <DatePicker
    calendar={{ dateRangeType: dateRangeOptions[dateRangeType] }}
    placeholder="Select a date..."
    className={styles.control}
  />
      </Field>
      <div>
        <Label htmlFor="select-daterange-id">Select a DateRangeType</Label>
        <Select
    onChange={(ev, data) => setDateRangeType(data.value)}
    value={dateRangeType}
    className={styles.control}
    id="select-daterange-id"
  >
          {Object.keys(dateRangeOptions).map((key) => <option key={key}>{key}</option>)}
        </Select>
      </div>
    </div>;
};

export default DateRange;
