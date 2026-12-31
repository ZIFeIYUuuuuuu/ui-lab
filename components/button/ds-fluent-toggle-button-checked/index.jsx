import React from "react";
import { makeStyles } from "@griffel/react";
import { ToggleButton } from "@fluentui/react-button";
const useStyles = makeStyles({
  wrapper: {
    columnGap: "15px",
    display: "flex",
    minWidth: "min-content"
  }
});
export const Checked = () => {
  const styles = useStyles();
  return <div className={styles.wrapper}>
      <ToggleButton checked={true}>Controlled checked state</ToggleButton>
      <ToggleButton checked={false}>Controlled unchecked state</ToggleButton>
    </div>;
};

export default Checked;
