import * as React from "react";
import { useId } from "@fluentui/react-utilities";
import { Button } from "@fluentui/react-button";
import { Field } from "@fluentui/react-field";
import { RadioGroup, Radio } from "@fluentui/react-radio";
import { Toaster, useToastController, ToastTitle, Toast } from "@fluentui/react-toast";
export const MultipleToasters = () => {
  const first = useId("toaster-1");
  const second = useId("toaster-2");
  const [toaster, setToaster] = React.useState(first);
  const { dispatchToast: dispatchFirstToast } = useToastController(first);
  const { dispatchToast: dispatchSecondToast } = useToastController(second);
  const notify = () => {
    if (toaster === first) {
      dispatchFirstToast(
        <Toast>
          <ToastTitle>First toaster</ToastTitle>
        </Toast>,
        { intent: "info" }
      );
    } else {
      dispatchSecondToast(
        <Toast>
          <ToastTitle>Second toaster</ToastTitle>
        </Toast>,
        { intent: "info" }
      );
    }
  };
  return <>
      <Field label="Choose toaster">
        <RadioGroup value={toaster} onChange={(e, data) => setToaster(data.value)}>
          <Radio label="First toaster" value={first} />
          <Radio label="Second toaster" value={second} />
        </RadioGroup>
      </Field>
      <Toaster toasterId={first} position="bottom-end" />
      <Toaster toasterId={second} position="top-end" />
      <Button onClick={notify}>Make toast</Button>
    </>;
};

export default MultipleToasters;
