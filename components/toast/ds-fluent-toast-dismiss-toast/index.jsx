import * as React from "react";
import { useId } from "@fluentui/react-utilities";
import { Button } from "@fluentui/react-button";
import { Toaster, useToastController, ToastTitle, Toast } from "@fluentui/react-toast";
export const DismissToast = () => {
  const toasterId = useId("toaster");
  const toastId = useId("example");
  const [unmounted, setUnmounted] = React.useState(true);
  const { dispatchToast, dismissToast } = useToastController(toasterId);
  const notify = () => {
    dispatchToast(
      <Toast>
        <ToastTitle>This is a toast</ToastTitle>
      </Toast>,
      { toastId, intent: "success", onStatusChange: (e, { status }) => setUnmounted(status === "unmounted") }
    );
    setUnmounted(false);
  };
  const dismiss = () => dismissToast(toastId);
  return <>
      <Toaster toasterId={toasterId} />
      <Button onClick={unmounted ? notify : dismiss}>{unmounted ? "Make" : "Dismiss"} toast</Button>
    </>;
};

export default DismissToast;
