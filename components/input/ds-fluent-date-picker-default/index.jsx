import React from "react";
import { DatePicker } from "@fluentui/react-datepicker-compat";
import { Field } from "@fluentui/react-field";
import { makeStyles } from "@griffel/react";
const useStyles = makeStyles({
  control: {
    maxWidth: "300px"
  }
});
export const Default = (props) => {
  const styles = useStyles();
  return <Field label="Select a date">
      <DatePicker className={styles.control} placeholder="Select a date..." {...props} />
    </Field>;
};

export default Default;
