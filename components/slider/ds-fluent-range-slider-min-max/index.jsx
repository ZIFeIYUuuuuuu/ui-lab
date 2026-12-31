import React from "react";
import { Label } from "@fluentui/react-label";
import { makeStyles } from "@griffel/react";
import { useId } from "@fluentui/react-utilities";
import { RangeSlider } from "@fluentui/react-range-slider-preview";
const useStyles = makeStyles({
  wrapper: {
    display: "flex",
    alignItems: "center",
    columnGap: "0.5rem"
  }
});
export const MinMax = () => {
  const labelId = useId("rangeslider-min-max-label-");
  const styles = useStyles();
  const min = 10;
  const max = 60;
  return <>
      <Label id={labelId}>Min/Max Example</Label>
      <div className={styles.wrapper}>
        <Label aria-hidden>{min}</Label>
        <RangeSlider
    aria-labelledby={labelId}
    min={min}
    max={max}
    defaultValue={{ start: 20, end: 50 }}
    startInput={{ "aria-label": "Minimum" }}
    endInput={{ "aria-label": "Maximum" }}
  />
        <Label aria-hidden>{max}</Label>
      </div>
    </>;
};

export default MinMax;
