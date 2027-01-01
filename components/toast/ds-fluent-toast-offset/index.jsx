import * as React from "react";
import { useId } from "@fluentui/react-utilities";
import { Button } from "@fluentui/react-button";
import { Field } from "@fluentui/react-field";
import { SpinButton } from "@fluentui/react-spinbutton";
import { RadioGroup, Radio } from "@fluentui/react-radio";
import { makeStyles } from "@griffel/react";
import { Toaster, useToastController, ToastTitle, Toast } from "@fluentui/react-toast";
const useStyles = makeStyles({
  playground: {
    display: "grid",
    gridTemplateColumns: "25% 75%",
    columnGap: "20px",
    rowGap: "20px"
  },
  horizontal: {
    gridColumnEnd: 2
  },
  vertical: {
    gridRowStart: 2,
    gridColumnEnd: 2
  },
  positions: {
    gridRowStart: 1,
    gridRowEnd: 3,
    gridColumnStart: 2
  }
});
export const Offset = () => {
  const styles = useStyles();
  const toasterId = useId("toaster");
  const { dispatchToast } = useToastController(toasterId);
  const [horizontal, setHorizontal] = React.useState(20);
  const [vertical, setVertical] = React.useState(16);
  const [position, setPosition] = React.useState("bottom-end");
  const notify = () => dispatchToast(
    <Toast>
        <ToastTitle>
          Offset: {horizontal}, {vertical}
        </ToastTitle>
      </Toast>,
    { position, intent: "info" }
  );
  return <>
      <div className={styles.playground}>
        <Field label="Horizontal offset" className={styles.horizontal}>
          <SpinButton
    value={horizontal}
    onChange={(e, data) => {
      if (data.value) {
        setHorizontal(data.value);
      } else if (data.displayValue !== void 0) {
        const newValue = parseFloat(data.displayValue);
        if (!Number.isNaN(newValue)) {
          setHorizontal(newValue);
        }
      }
    }}
  />
        </Field>
        <Field label="Vertical offset" className={styles.vertical}>
          <SpinButton
    value={vertical}
    onChange={(e, data) => {
      if (data.value) {
        setVertical(data.value);
      } else if (data.displayValue !== void 0) {
        const newValue = parseFloat(data.displayValue);
        if (!Number.isNaN(newValue)) {
          setVertical(newValue);
        }
      }
    }}
  />
        </Field>
        <Field label="Toast position" className={styles.positions}>
          <RadioGroup value={position} onChange={(e, data) => setPosition(data.value)}>
            <Radio label="bottom" value="bottom" />
            <Radio label="bottom-start" value="bottom-start" />
            <Radio label="bottom-end" value="bottom-end" />
            <Radio label="top" value="top" />
            <Radio label="top-start" value="top-start" />
            <Radio label="top-end" value="top-end" />
          </RadioGroup>
        </Field>
      </div>
      <br />
      <Button onClick={() => notify()}>Make toast</Button>
      <Toaster toasterId={toasterId} offset={{ horizontal, vertical }} />
    </>;
};

export default Offset;
