import * as React from "react";
import { useId } from "@fluentui/react-utilities";
import { Button } from "@fluentui/react-button";
import { Link } from "@fluentui/react-link";
import { SpinButton } from "@fluentui/react-spinbutton";
import { Field } from "@fluentui/react-field";
import { Toaster, useToastController, ToastTitle, Toast, ToastTrigger } from "@fluentui/react-toast";
export const CustomTimeout = () => {
  const [timeout, setDismissTimeout] = React.useState(1e3);
  const toasterId = useId("toaster");
  const { dispatchToast } = useToastController(toasterId);
  const notify = () => dispatchToast(
    <Toast>
        <ToastTitle
      action={<ToastTrigger>
              <Link>Dismiss</Link>
            </ToastTrigger>}
    >
          {timeout >= 0 ? `Custom timeout ${timeout}ms` : `Dismiss manually`}
        </ToastTitle>
      </Toast>,
    { timeout, intent: "info" }
  );
  return <>
      <Field label="Timeout" hint="Timeout is in milliseconds">
        <SpinButton
    value={timeout}
    onChange={(e, data) => {
      if (data.value) {
        setDismissTimeout(data.value);
      } else if (data.displayValue !== void 0) {
        const newValue = parseFloat(data.displayValue);
        if (!Number.isNaN(newValue)) {
          setDismissTimeout(newValue);
        }
      }
    }}
  />
      </Field>
      <br />
      <Toaster toasterId={toasterId} />
      <Button onClick={notify}>Make toast</Button>
    </>;
};

export default CustomTimeout;
