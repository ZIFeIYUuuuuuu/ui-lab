import React from "react";
import { makeStyles } from "@griffel/react";
import { useId } from "@fluentui/react-utilities";
import { Input } from "@fluentui/react-input";
import { Label } from "@fluentui/react-label";
const useStyles = makeStyles({
  root: {
    display: "flex",
    flexDirection: "column",
    rowGap: "5px",
    maxWidth: "300px"
  }
});
export const Placeholder = () => {
  const inputId = useId("input-with-placeholder");
  const styles = useStyles();
  return <div className={styles.root}>
      <Label htmlFor={inputId}>Input with a placeholder</Label>
      <Input placeholder="This is a placeholder" id={inputId} />
    </div>;
};

export default Placeholder;
