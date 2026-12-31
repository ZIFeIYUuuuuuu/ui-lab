import React from "react";
import { Field } from "@fluentui/react-field";
import { makeStyles } from "@griffel/react";
import { TimePicker } from "@fluentui/react-timepicker-compat";
const useStyles = makeStyles({
  root: {
    maxWidth: "300px"
  }
});
export const Default = (props) => {
  const styles = useStyles();
  return <Field label="Coffee time" className={styles.root}>
      <TimePicker {...props} />
    </Field>;
};

export default Default;
