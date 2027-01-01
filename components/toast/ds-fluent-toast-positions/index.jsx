import * as React from "react";
import { useId } from "@fluentui/react-utilities";
import { Button } from "@fluentui/react-button";
import { Field } from "@fluentui/react-field";
import { RadioGroup, Radio } from "@fluentui/react-radio";
import { Toaster, useToastController, ToastTitle, Toast } from "@fluentui/react-toast";
export const ToastPositions = () => {
  const toasterId = useId("toaster");
  const { dispatchToast } = useToastController(toasterId);
  const [position, setPosition] = React.useState("top");
  const notify = () => dispatchToast(
    <Toast>
        <ToastTitle>This toast is {position}</ToastTitle>
      </Toast>,
    { position, intent: "success" }
  );
  return <>
      <Field label="Select a position">
        <RadioGroup value={position} onChange={(e, data) => setPosition(data.value)}>
          <Radio label="bottom" value="bottom" />
          <Radio label="bottom-start" value="bottom-start" />
          <Radio label="bottom-end" value="bottom-end" />
          <Radio label="top" value="top" />
          <Radio label="top-start" value="top-start" />
          <Radio label="top-end" value="top-end" />
        </RadioGroup>
      </Field>
      <Toaster toasterId={toasterId} />
      <Button onClick={() => notify()}>Make toast</Button>
    </>;
};

export default ToastPositions;
