import * as React from "react";
import { useId } from "@fluentui/react-utilities";
import { Button } from "@fluentui/react-button";
import { Field } from "@fluentui/react-field";
import { SpinButton } from "@fluentui/react-spinbutton";
import { Toaster, useToastController, ToastTitle, Toast } from "@fluentui/react-toast";
export const ToasterLimit = () => {
  const toasterId = useId("toaster");
  const { dispatchToast } = useToastController(toasterId);
  const [limit, setLimit] = React.useState(3);
  const notify = () => dispatchToast(
    <Toast>
        <ToastTitle>Limited to 3 toasts</ToastTitle>
      </Toast>,
    { intent: "success" }
  );
  return <>
      <Field label="Toaster Limit">
        <SpinButton
    value={limit}
    onChange={(e, data) => {
      if (data.value) {
        setLimit(data.value);
      } else if (data.displayValue !== void 0) {
        const newValue = parseFloat(data.displayValue);
        if (!Number.isNaN(newValue)) {
          setLimit(newValue);
        }
      }
    }}
  />
      </Field>
      <br />
      <Toaster toasterId={toasterId} limit={limit} />
      <Button onClick={notify}>Make toast</Button>
    </>;
};

export default ToasterLimit;
