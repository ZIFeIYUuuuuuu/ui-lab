import React from "react";
import { useId } from "@fluentui/react-utilities";
import { Label } from "@fluentui/react-label";
import { Slider } from "@fluentui/react-slider";
import { makeStyles } from "@griffel/react";
const useStyles = makeStyles({
  wrapper: {
    display: "flex",
    alignItems: "center"
  }
});
export const MinMax = () => {
  const styles = useStyles();
  const id = useId();
  const min = 10;
  const max = 50;
  return <>
      <Label htmlFor={id}>Min/Max Example</Label>
      <div className={styles.wrapper}>
        <Label aria-hidden>{min}</Label>
        <Slider min={min} max={max} defaultValue={20} id={id} />
        <Label aria-hidden>{max}</Label>
      </div>
    </>;
};

export default MinMax;
